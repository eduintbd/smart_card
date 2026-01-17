/**
 * Offline Queue Manager
 * Handles failed NFC operations with retry logic and persistence
 */

import { supabase } from '@/integrations/supabase/client';
import { generateDeviceId } from './deviceFingerprint';

export interface QueuedOperation {
  id: string;
  operationType: 'nfc_tap' | 'lead_submit' | 'tag_write';
  payload: Record<string, unknown>;
  createdAt: string;
  retryCount: number;
  lastRetryAt: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  deviceId: string;
}

export interface QueueStats {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  total: number;
}

const MAX_RETRIES = 5;
const RETRY_DELAYS = [1000, 5000, 15000, 60000, 300000]; // 1s, 5s, 15s, 1m, 5m

class OfflineQueueManager {
  private isProcessing = false;
  private deviceId: string;
  private onlineHandler: () => void;

  constructor() {
    this.deviceId = generateDeviceId();
    this.onlineHandler = () => this.processQueue();
    
    // Listen for online events
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.onlineHandler);
    }
  }

  /**
   * Add operation to queue
   */
  async enqueue(
    operationType: QueuedOperation['operationType'],
    payload: Record<string, unknown>
  ): Promise<string> {
    const id = `queue_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    
    // Try to save to Supabase first
    try {
      const { error } = await supabase
        .from('offline_queue')
        .insert([{
          id,
          operation_type: operationType,
          payload: payload as unknown as import('@/integrations/supabase/types').Json,
          device_id: this.deviceId,
          status: 'pending',
          retry_count: 0,
        }]);

      if (error) throw error;
    } catch {
      // Fall back to localStorage if Supabase fails
      this.saveToLocalStorage({
        id,
        operationType,
        payload,
        createdAt: new Date().toISOString(),
        retryCount: 0,
        lastRetryAt: null,
        status: 'pending',
        errorMessage: null,
        deviceId: this.deviceId,
      });
    }

    // Trigger queue processing
    this.processQueue();
    
    return id;
  }

  /**
   * Save operation to localStorage as backup
   */
  private saveToLocalStorage(operation: QueuedOperation): void {
    const queue = this.getLocalQueue();
    queue.push(operation);
    localStorage.setItem('offline_queue', JSON.stringify(queue));
  }

  /**
   * Get queue from localStorage
   */
  private getLocalQueue(): QueuedOperation[] {
    try {
      const stored = localStorage.getItem('offline_queue');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Update localStorage queue
   */
  private updateLocalQueue(queue: QueuedOperation[]): void {
    localStorage.setItem('offline_queue', JSON.stringify(queue));
  }

  /**
   * Process pending operations
   */
  async processQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine) return;
    
    this.isProcessing = true;

    try {
      // Process Supabase queue
      await this.processSupabaseQueue();
      
      // Process localStorage queue (backup)
      await this.processLocalQueue();
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process operations from Supabase
   */
  private async processSupabaseQueue(): Promise<void> {
    const { data: operations, error } = await supabase
      .from('offline_queue')
      .select('*')
      .eq('device_id', this.deviceId)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(10);

    if (error || !operations) return;

    for (const op of operations) {
      await this.processOperation({
        id: op.id,
        operationType: op.operation_type as QueuedOperation['operationType'],
        payload: op.payload as Record<string, unknown>,
        createdAt: op.created_at,
        retryCount: op.retry_count,
        lastRetryAt: op.last_retry_at,
        status: op.status as QueuedOperation['status'],
        errorMessage: op.error_message,
        deviceId: op.device_id || this.deviceId,
      });
    }
  }

  /**
   * Process operations from localStorage
   */
  private async processLocalQueue(): Promise<void> {
    const queue = this.getLocalQueue();
    const pendingOps = queue.filter(op => op.status === 'pending');
    
    for (const op of pendingOps) {
      await this.processOperation(op);
    }
  }

  /**
   * Process a single operation
   */
  private async processOperation(operation: QueuedOperation): Promise<void> {
    if (operation.retryCount >= MAX_RETRIES) {
      await this.markFailed(operation, 'Max retries exceeded');
      return;
    }

    // Check retry delay
    if (operation.lastRetryAt) {
      const delay = RETRY_DELAYS[Math.min(operation.retryCount, RETRY_DELAYS.length - 1)];
      const timeSinceLastRetry = Date.now() - new Date(operation.lastRetryAt).getTime();
      if (timeSinceLastRetry < delay) return;
    }

    try {
      await this.markProcessing(operation);
      await this.executeOperation(operation);
      await this.markCompleted(operation);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.incrementRetry(operation, errorMessage);
    }
  }

  /**
   * Execute the queued operation
   */
  private async executeOperation(operation: QueuedOperation): Promise<void> {
    switch (operation.operationType) {
      case 'nfc_tap':
        await supabase.from('nfc_taps').insert([operation.payload as Record<string, unknown> as import('@/integrations/supabase/types').Database['public']['Tables']['nfc_taps']['Insert']]);
        break;
      case 'lead_submit':
        await supabase.from('leads').insert([operation.payload as Record<string, unknown> as import('@/integrations/supabase/types').Database['public']['Tables']['leads']['Insert']]);
        break;
      case 'tag_write':
        // Tag writes are handled differently - just mark as success
        break;
      default:
        throw new Error(`Unknown operation type: ${operation.operationType}`);
    }
  }

  /**
   * Mark operation as processing
   */
  private async markProcessing(operation: QueuedOperation): Promise<void> {
    await supabase
      .from('offline_queue')
      .update({ status: 'processing' })
      .eq('id', operation.id);
    
    // Update local queue
    const queue = this.getLocalQueue();
    const index = queue.findIndex(op => op.id === operation.id);
    if (index >= 0) {
      queue[index].status = 'processing';
      this.updateLocalQueue(queue);
    }
  }

  /**
   * Mark operation as completed
   */
  private async markCompleted(operation: QueuedOperation): Promise<void> {
    await supabase
      .from('offline_queue')
      .update({ status: 'completed' })
      .eq('id', operation.id);
    
    // Remove from local queue
    const queue = this.getLocalQueue().filter(op => op.id !== operation.id);
    this.updateLocalQueue(queue);
  }

  /**
   * Mark operation as failed
   */
  private async markFailed(operation: QueuedOperation, errorMessage: string): Promise<void> {
    await supabase
      .from('offline_queue')
      .update({ status: 'failed', error_message: errorMessage })
      .eq('id', operation.id);
    
    // Update local queue
    const queue = this.getLocalQueue();
    const index = queue.findIndex(op => op.id === operation.id);
    if (index >= 0) {
      queue[index].status = 'failed';
      queue[index].errorMessage = errorMessage;
      this.updateLocalQueue(queue);
    }
  }

  /**
   * Increment retry count
   */
  private async incrementRetry(operation: QueuedOperation, errorMessage: string): Promise<void> {
    const now = new Date().toISOString();
    
    await supabase
      .from('offline_queue')
      .update({
        status: 'pending',
        retry_count: operation.retryCount + 1,
        last_retry_at: now,
        error_message: errorMessage,
      })
      .eq('id', operation.id);
    
    // Update local queue
    const queue = this.getLocalQueue();
    const index = queue.findIndex(op => op.id === operation.id);
    if (index >= 0) {
      queue[index].status = 'pending';
      queue[index].retryCount = operation.retryCount + 1;
      queue[index].lastRetryAt = now;
      queue[index].errorMessage = errorMessage;
      this.updateLocalQueue(queue);
    }
  }

  /**
   * Get queue statistics
   */
  async getStats(): Promise<QueueStats> {
    const { data, error } = await supabase
      .from('offline_queue')
      .select('status')
      .eq('device_id', this.deviceId);

    if (error || !data) {
      return { pending: 0, processing: 0, completed: 0, failed: 0, total: 0 };
    }

    const stats: QueueStats = {
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      total: data.length,
    };

    for (const item of data) {
      const status = item.status as QueuedOperation['status'];
      if (status in stats) {
        stats[status]++;
      }
    }

    return stats;
  }

  /**
   * Clear completed operations
   */
  async clearCompleted(): Promise<void> {
    await supabase
      .from('offline_queue')
      .delete()
      .eq('device_id', this.deviceId)
      .eq('status', 'completed');
    
    const queue = this.getLocalQueue().filter(op => op.status !== 'completed');
    this.updateLocalQueue(queue);
  }

  /**
   * Retry failed operations
   */
  async retryFailed(): Promise<void> {
    await supabase
      .from('offline_queue')
      .update({ status: 'pending', retry_count: 0 })
      .eq('device_id', this.deviceId)
      .eq('status', 'failed');
    
    const queue = this.getLocalQueue();
    queue.forEach(op => {
      if (op.status === 'failed') {
        op.status = 'pending';
        op.retryCount = 0;
      }
    });
    this.updateLocalQueue(queue);
    
    this.processQueue();
  }

  /**
   * Cleanup listeners
   */
  destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.onlineHandler);
    }
  }
}

// Export singleton instance
export const offlineQueue = new OfflineQueueManager();
