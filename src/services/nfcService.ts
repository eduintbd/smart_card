import { Capacitor } from '@capacitor/core';
import { getDeviceFingerprint, getDeviceLocation, DeviceFingerprint, LocationData } from '@/utils/deviceFingerprint';
import { analyzeTag, calculateQualityScore, TagSpecification, ScanQualityMetrics } from '@/utils/tagAnalyzer';
import { offlineQueue } from '@/utils/offlineQueue';

// Type declarations for Web NFC API
declare global {
  interface Window {
    NDEFReader: typeof NDEFReader;
  }
  
  class NDEFReader {
    scan(): Promise<void>;
    write(message: NDEFWriteOptions): Promise<void>;
    addEventListener(type: 'reading', callback: (event: NDEFReadingEvent) => void): void;
    addEventListener(type: 'readingerror', callback: (event: Event) => void): void;
  }
  
  interface NDEFWriteOptions {
    records: NDEFRecord[];
  }
  
  interface NDEFRecord {
    recordType: string;
    data?: string | ArrayBuffer;
  }
  
  interface NDEFReadingEvent {
    serialNumber: string;
    message: NDEFMessage;
  }
  
  interface NDEFMessage {
    records: NDEFRecord[];
  }
}

export type NfcPlatform = 'native-ios' | 'native-android' | 'web-nfc' | 'unsupported';

export interface NfcScanResult {
  cardId: string;
  tagSpecs: TagSpecification;
  qualityMetrics: ScanQualityMetrics;
  deviceFingerprint: DeviceFingerprint;
  location: LocationData | null;
}

export interface NfcWriteOptions {
  url: string;
}

export interface NfcWriteResult {
  success: boolean;
  durationMs: number;
  retryCount: number;
}

export interface ContinuousScanOptions {
  onCardScanned: (result: NfcScanResult) => void;
  onError: (error: Error) => void;
  onComplete?: () => void;
}

export interface BulkWriteProgress {
  total: number;
  completed: number;
  failed: number;
  currentCard: number;
}

export interface BulkWriteOptions {
  urls: string[];
  onProgress: (progress: BulkWriteProgress) => void;
  onCardReady: () => Promise<void>;
}

class NfcService {
  private reader: NDEFReader | null = null;
  private isContinuousScanning = false;
  private scanStartTime = 0;
  private currentRetryCount = 0;
  private maxRetries = 3;
  private retryDelayMs = 500;

  /**
   * Detect the current platform and NFC support
   */
  getPlatform(): NfcPlatform {
    if (Capacitor.isNativePlatform()) {
      const platform = Capacitor.getPlatform();
      if (platform === 'ios') return 'native-ios';
      if (platform === 'android') return 'native-android';
    }
    
    // Check for Web NFC API (Chrome on Android)
    if ('NDEFReader' in window) {
      return 'web-nfc';
    }
    
    return 'unsupported';
  }

  /**
   * Check if NFC is supported on the current platform
   */
  isSupported(): boolean {
    return this.getPlatform() !== 'unsupported';
  }

  /**
   * Check if NFC writing is supported
   */
  isWriteSupported(): boolean {
    const platform = this.getPlatform();
    return platform === 'native-ios' || platform === 'native-android' || platform === 'web-nfc';
  }

  /**
   * Get a user-friendly message about NFC support
   */
  getSupportMessage(): string {
    const platform = this.getPlatform();
    
    switch (platform) {
      case 'native-ios':
        return 'NFC is supported on this iOS device';
      case 'native-android':
        return 'NFC is supported on this Android device';
      case 'web-nfc':
        return 'NFC is supported via Web NFC API';
      case 'unsupported':
        return 'NFC scanning requires Chrome on Android or the native mobile app. You can still enter the card ID manually.';
    }
  }

  /**
   * Start scanning for NFC cards with enhanced data collection
   * Returns a promise that resolves with the card ID and specs when a card is detected
   */
  async scanCard(): Promise<NfcScanResult> {
    const platform = this.getPlatform();
    
    if (platform === 'native-ios' || platform === 'native-android') {
      throw new Error('Native NFC scanning requires the app to be built. Use "npm run build" then "npx cap sync" and run on device.');
    }
    
    if (platform === 'web-nfc') {
      return this.scanWithWebNFC();
    }
    
    throw new Error('NFC is not supported on this platform');
  }

  private async scanWithWebNFC(): Promise<NfcScanResult> {
    this.scanStartTime = Date.now();
    this.currentRetryCount = 0;

    return this.attemptScan();
  }

  private async attemptScan(): Promise<NfcScanResult> {
    return new Promise(async (resolve, reject) => {
      try {
        this.reader = new window.NDEFReader();
        await this.reader.scan();
        
        // Get device info in parallel
        const [location] = await Promise.all([
          getDeviceLocation(),
        ]);
        
        const deviceFingerprint = getDeviceFingerprint();

        this.reader.addEventListener('reading', (event: NDEFReadingEvent) => {
          const scanDuration = Date.now() - this.scanStartTime;
          const cardId = event.serialNumber.replace(/:/g, '').toUpperCase();
          
          // Analyze the tag
          const tagSpecs = analyzeTag(cardId);
          const qualityMetrics = calculateQualityScore(scanDuration, this.currentRetryCount);
          
          resolve({
            cardId,
            tagSpecs,
            qualityMetrics,
            deviceFingerprint,
            location,
          });
        });
        
        this.reader.addEventListener('readingerror', async () => {
          this.currentRetryCount++;
          
          if (this.currentRetryCount < this.maxRetries) {
            // Wait and retry
            await new Promise(r => setTimeout(r, this.retryDelayMs));
            try {
              const result = await this.attemptScan();
              resolve(result);
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error('Could not read the NFC card after multiple attempts. Try repositioning the card.'));
          }
        });
      } catch (error: unknown) {
        if (error instanceof Error && error.name === 'NotAllowedError') {
          reject(new Error('NFC permission denied. Please allow NFC access.'));
        } else {
          reject(error);
        }
      }
    });
  }

  /**
   * Start continuous scanning mode for multiple cards
   */
  async startContinuousScan(options: ContinuousScanOptions): Promise<void> {
    if (this.isContinuousScanning) {
      throw new Error('Continuous scanning is already active');
    }

    this.isContinuousScanning = true;

    while (this.isContinuousScanning) {
      try {
        const result = await this.scanCard();
        options.onCardScanned(result);
        
        // Small delay between scans
        await new Promise(r => setTimeout(r, 1000));
      } catch (error) {
        options.onError(error as Error);
        
        // If error is critical, stop scanning
        if (error instanceof Error && error.name === 'NotAllowedError') {
          this.isContinuousScanning = false;
          break;
        }
      }
    }

    options.onComplete?.();
  }

  /**
   * Stop continuous scanning
   */
  stopContinuousScan(): void {
    this.isContinuousScanning = false;
    this.stopScanning();
  }

  /**
   * Write a URL to an NFC card with retry logic
   */
  async writeUrl(url: string): Promise<NfcWriteResult> {
    const platform = this.getPlatform();
    
    if (platform === 'native-ios' || platform === 'native-android') {
      throw new Error('Native NFC writing requires the app to be built. Use "npm run build" then "npx cap sync" and run on device.');
    }
    
    if (platform === 'web-nfc') {
      return this.writeWithWebNFC(url);
    }
    
    throw new Error('NFC writing is not supported on this platform');
  }

  private async writeWithWebNFC(url: string): Promise<NfcWriteResult> {
    const startTime = Date.now();
    let retryCount = 0;
    
    while (retryCount <= this.maxRetries) {
      try {
        const ndef = new window.NDEFReader();
        await ndef.write({
          records: [{ recordType: 'url', data: url }]
        });
        
        return {
          success: true,
          durationMs: Date.now() - startTime,
          retryCount,
        };
      } catch (error: unknown) {
        retryCount++;
        
        if (error instanceof Error && error.name === 'NotAllowedError') {
          throw new Error('NFC permission denied. Please allow NFC access.');
        }
        
        if (retryCount > this.maxRetries) {
          // Queue for offline retry
          await this.queueFailedWrite(url, error instanceof Error ? error.message : 'Unknown error');
          throw new Error('Failed to write to NFC card. Operation queued for retry.');
        }
        
        // Wait before retry
        await new Promise(r => setTimeout(r, this.retryDelayMs * retryCount));
      }
    }
    
    return {
      success: false,
      durationMs: Date.now() - startTime,
      retryCount,
    };
  }

  /**
   * Queue failed write for offline retry
   */
  private async queueFailedWrite(url: string, errorMessage: string): Promise<void> {
    await offlineQueue.enqueue('tag_write', {
      url,
      errorMessage,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Bulk write URLs to multiple cards with progress tracking
   */
  async bulkWrite(options: BulkWriteOptions): Promise<{ completed: number; failed: number }> {
    const progress: BulkWriteProgress = {
      total: options.urls.length,
      completed: 0,
      failed: 0,
      currentCard: 0,
    };

    for (let i = 0; i < options.urls.length; i++) {
      progress.currentCard = i + 1;
      options.onProgress({ ...progress });
      
      // Wait for user to position new card
      await options.onCardReady();
      
      try {
        await this.writeUrl(options.urls[i]);
        progress.completed++;
      } catch {
        progress.failed++;
      }
      
      options.onProgress({ ...progress });
    }

    return {
      completed: progress.completed,
      failed: progress.failed,
    };
  }

  /**
   * Compare two scanned tags
   */
  compareTags(tag1: NfcScanResult, tag2: NfcScanResult): {
    match: boolean;
    differences: string[];
  } {
    const differences: string[] = [];

    if (tag1.cardId === tag2.cardId) {
      return { match: true, differences: [] };
    }

    if (tag1.tagSpecs.technology !== tag2.tagSpecs.technology) {
      differences.push(`Technology: ${tag1.tagSpecs.technology} vs ${tag2.tagSpecs.technology}`);
    }
    if (tag1.tagSpecs.manufacturer !== tag2.tagSpecs.manufacturer) {
      differences.push(`Manufacturer: ${tag1.tagSpecs.manufacturer} vs ${tag2.tagSpecs.manufacturer}`);
    }
    if (tag1.tagSpecs.capacity !== tag2.tagSpecs.capacity) {
      differences.push(`Capacity: ${tag1.tagSpecs.capacityFormatted} vs ${tag2.tagSpecs.capacityFormatted}`);
    }

    return { match: false, differences };
  }

  /**
   * Get real-time scan quality indicator
   */
  getScanQualityColor(qualityScore: number): string {
    if (qualityScore >= 80) return 'text-green-500';
    if (qualityScore >= 50) return 'text-yellow-500';
    return 'text-red-500';
  }

  /**
   * Stop any active NFC scanning
   */
  stopScanning(): void {
    this.reader = null;
    this.isContinuousScanning = false;
  }
}

export const nfcService = new NfcService();
