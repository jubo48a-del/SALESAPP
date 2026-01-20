
import { Sale, ApplicationRecord, DueRecord } from './types';

const DB_NAME = 'MadinaAviationDB';
const DB_VERSION = 2; // Incremented version for new store

export class DBManager {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('sales')) {
          db.createObjectStore('sales', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('applications')) {
          db.createObjectStore('applications', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('dues')) {
          db.createObjectStore('dues', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  private getStore(name: string, mode: IDBTransactionMode = 'readonly') {
    if (!this.db) throw new Error('DB not initialized');
    const transaction = this.db.transaction(name, mode);
    return transaction.objectStore(name);
  }

  async add<T>(storeName: string, data: T): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readwrite');
      const request = store.add(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async update<T>(storeName: string, data: T): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readwrite');
      const request = store.put(data);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getByKey<T>(storeName: string, key: string): Promise<T | null> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName: string, id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(storeName, 'readwrite');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async exportAllData(): Promise<string> {
    const sales = await this.getAll('sales');
    const applications = await this.getAll('applications');
    const dues = await this.getAll('dues');
    const settings = await this.getAll('settings');
    
    return JSON.stringify({
      version: DB_VERSION,
      timestamp: Date.now(),
      data: { sales, applications, dues, settings }
    });
  }

  async importData(jsonString: string): Promise<void> {
    const parsed = JSON.parse(jsonString);
    const { sales, applications, dues, settings } = parsed.data;

    const clearAndFill = async (storeName: string, dataArray: any[]) => {
      const store = this.getStore(storeName, 'readwrite');
      store.clear();
      for (const item of dataArray) {
        store.put(item);
      }
    };

    if (sales) await clearAndFill('sales', sales);
    if (applications) await clearAndFill('applications', applications);
    if (dues) await clearAndFill('dues', dues);
    if (settings) await clearAndFill('settings', settings);
  }
}

export const db = new DBManager();
