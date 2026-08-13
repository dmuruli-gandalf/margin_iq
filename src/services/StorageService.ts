class StorageService {
  private prefix: string;

  constructor(prefix = 'margin_iq_') {
    this.prefix = prefix;
  }

  private _key(key: string): string {
    return this.prefix + key;
  }

  get(key: string): string | null {
    try {
      return localStorage.getItem(this._key(key));
    } catch {
      return null;
    }
  }

  set(key: string, value: string): boolean {
    try {
      localStorage.setItem(this._key(key), value);
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string): boolean {
    try {
      localStorage.removeItem(this._key(key));
      return true;
    } catch {
      return false;
    }
  }

  clear(): boolean {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
      return true;
    } catch {
      return false;
    }
  }

  getToken(): string | null {
    return this.get('token');
  }

  setToken(token: string): boolean {
    return this.set('token', token);
  }

  getRefreshToken(): string | null {
    return this.get('refresh_token');
  }

  setRefreshToken(token: string): boolean {
    return this.set('refresh_token', token);
  }

  clearAuth(): void {
    this.remove('token');
    this.remove('refresh_token');
  }
}

export const storageService = new StorageService();
