import { Capacitor } from '@capacitor/core';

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
}

export interface NfcWriteOptions {
  url: string;
}

class NfcService {
  private reader: NDEFReader | null = null;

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
   * Start scanning for NFC cards
   * Returns a promise that resolves with the card ID when a card is detected
   */
  async scanCard(): Promise<NfcScanResult> {
    const platform = this.getPlatform();
    
    if (platform === 'native-ios' || platform === 'native-android') {
      // For native platforms, we'll use a simple prompt approach
      // The actual native NFC plugin would be integrated here
      // For now, this shows that native is available but requires the plugin
      throw new Error('Native NFC scanning requires the app to be built. Use "npm run build" then "npx cap sync" and run on device.');
    }
    
    if (platform === 'web-nfc') {
      return this.scanWithWebNFC();
    }
    
    throw new Error('NFC is not supported on this platform');
  }

  private async scanWithWebNFC(): Promise<NfcScanResult> {
    return new Promise(async (resolve, reject) => {
      try {
        this.reader = new window.NDEFReader();
        await this.reader.scan();
        
        this.reader.addEventListener('reading', (event: NDEFReadingEvent) => {
          const cardId = event.serialNumber.replace(/:/g, '').toUpperCase();
          resolve({ cardId });
        });
        
        this.reader.addEventListener('readingerror', () => {
          reject(new Error('Could not read the NFC card. Try again.'));
        });
      } catch (error: any) {
        if (error.name === 'NotAllowedError') {
          reject(new Error('NFC permission denied. Please allow NFC access.'));
        } else {
          reject(error);
        }
      }
    });
  }

  /**
   * Write a URL to an NFC card
   * The card will open this URL when tapped by any NFC-enabled device
   */
  async writeUrl(url: string): Promise<void> {
    const platform = this.getPlatform();
    
    if (platform === 'native-ios' || platform === 'native-android') {
      // For native platforms, we'll need the actual plugin
      throw new Error('Native NFC writing requires the app to be built. Use "npm run build" then "npx cap sync" and run on device.');
    }
    
    if (platform === 'web-nfc') {
      return this.writeWithWebNFC(url);
    }
    
    throw new Error('NFC writing is not supported on this platform');
  }

  private async writeWithWebNFC(url: string): Promise<void> {
    try {
      const ndef = new window.NDEFReader();
      await ndef.write({
        records: [{ recordType: 'url', data: url }]
      });
    } catch (error: any) {
      if (error.name === 'NotAllowedError') {
        throw new Error('NFC permission denied. Please allow NFC access.');
      }
      throw error;
    }
  }

  /**
   * Stop any active NFC scanning
   */
  stopScanning(): void {
    this.reader = null;
  }
}

export const nfcService = new NfcService();
