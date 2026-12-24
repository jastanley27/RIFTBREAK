const DB_NAME = 'riftbreak';
const DB_VERSION = 1;
const STORE = 'meta';
export class SaveSystem {
  constructor() {
    this.db = null;
    this.defaults = { version: 1, energy: 0, runs: 0, highestWave: 0, unlockedWeapons: ['plasma'], permanentDamage: 0, permanentSpeed: 0, cosmetics: [], stats: { kills: 0, bosses: 0 } };
  }
  async open() {
    if (this.db) return this.db;
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => { const db = e.target.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE); };
      req.onsuccess = () => { this.db = req.result; resolve(this.db); };
      req.onerror = () => reject(req.error);
    });
  }
  async load() {
    await this.open();
    return new Promise((resolve) => {
      const tx = this.db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get('profile');
      req.onsuccess = () => resolve(req.result || { ...this.defaults });
      req.onerror = () => resolve({ ...this.defaults });
    });
  }
  async save(data) {
    await this.open();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(STORE, 'readwrite');
      const payload = { ...this.defaults, ...data, version: DB_VERSION };
      const req = tx.objectStore(STORE).put(payload, 'profile');
      req.onsuccess = () => resolve(payload);
      req.onerror = () => reject(req.error);
    });
  }
}
