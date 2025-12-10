import { DB_NAME, DB_VERSION } from '../constants';
import { Room, Playlist, Favorite, User, PlaylistItem } from '../types';

// Simple Promise-based IndexedDB wrapper
class IndexedDbService {
  private db: IDBDatabase | null = null;

  async connect(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => reject("Database error: " + (event.target as any).error);

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create Object Stores
        if (!db.objectStoreNames.contains('rooms')) {
          db.createObjectStore('rooms', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('playlists')) {
          const playlistStore = db.createObjectStore('playlists', { keyPath: 'id' });
          playlistStore.createIndex('roomId', 'roomId', { unique: false });
        }
        if (!db.objectStoreNames.contains('favorites')) {
          const favStore = db.createObjectStore('favorites', { keyPath: 'id' });
          favStore.createIndex('ownerId', 'ownerId', { unique: false });
          favStore.createIndex('parentFolderId', 'parentFolderId', { unique: false });
        }
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id' });
        }
      };
    });
  }

  // --- Generic Helpers ---
  private async getTransaction(storeName: string, mode: IDBTransactionMode): Promise<IDBObjectStore> {
    const db = await this.connect();
    return db.transaction(storeName, mode).objectStore(storeName);
  }

  private async getAll<T>(storeName: string): Promise<T[]> {
    const store = await this.getTransaction(storeName, 'readonly');
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private async put<T>(storeName: string, item: T): Promise<void> {
    const store = await this.getTransaction(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(item);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private async delete(storeName: string, key: string): Promise<void> {
    const store = await this.getTransaction(storeName, 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- Specific Methods ---
  
  async getRooms(): Promise<Room[]> { return this.getAll<Room>('rooms'); }
  async saveRoom(room: Room): Promise<void> { return this.put('rooms', room); }
  
  async getFavorites(): Promise<Favorite[]> { return this.getAll<Favorite>('favorites'); }
  async saveFavorite(fav: Favorite): Promise<void> { return this.put('favorites', fav); }
  async deleteFavorite(id: string): Promise<void> { return this.delete('favorites', id); }

  async getPlaylists(): Promise<Playlist[]> { return this.getAll<Playlist>('playlists'); }
  async savePlaylist(pl: Playlist): Promise<void> { return this.put('playlists', pl); }

  // Initial Seed Data for Demo
  async seed() {
    const rooms = await this.getRooms();
    if (rooms.length === 0) {
      await this.saveRoom({ id: 'public-1', name: 'General Lounge', isPrivate: false });
      await this.saveRoom({ id: 'private-1', name: 'VIP Cinema', isPrivate: true, passwordHash: 'hashed_5555' });
    }
    const favs = await this.getFavorites();
    if (favs.length === 0) {
      await this.saveFavorite({ id: 'f1', isPublic: true, type: 'folder', name: 'Movies' });
      await this.saveFavorite({ id: 'f2', isPublic: true, type: 'folder', name: 'Live TV' });
    }
  }
}

export const dbService = new IndexedDbService();
