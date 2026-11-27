import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { beforeAll, afterAll, beforeEach } from 'vitest';

// Minimal browser mocks for frontend engine tests running in Node
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).Audio === 'undefined') {
  (globalThis as any).Audio = class {
    src: string;
    volume: number = 1.0;
    currentTime: number = 0;
    loop: boolean = false;
    onended: (() => void) | null = null;
    listeners: Record<string, Function[]> = {};
    constructor(src: string = '') {
      this.src = src;
    }
    addEventListener(event: string, fn: Function) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    }
    removeEventListener(event: string, fn: Function) {
      if (this.listeners[event]) {
        this.listeners[event] = this.listeners[event].filter((f) => f !== fn);
      }
    }
    dispatchEvent(event: any) {
      const type = typeof event === 'string' ? event : event?.type;
      (this.listeners[type] || []).forEach((fn) => fn(event));
      return true;
    }
    load() {}
    play() {
      return Promise.resolve();
    }
    pause() {}
  };
}
if (typeof (globalThis as any).Notification === 'undefined') {
  (globalThis as any).Notification = class {
    static permission = 'granted';
    constructor(public title: string, public options: any) {}
  };
}

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  (process.env as any).NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_minimum_32_characters_long_12345';
  process.env.JWT_REFRESH_SECRET = 'test_jwt_refresh_secret_key_minimum_32_characters_long_12345';

  try {
    const createPromise = MongoMemoryServer.create();
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('MongoMemoryServer startup timed out (offline sandbox)')), 2500)
    );
    mongoServer = await Promise.race([createPromise, timeoutPromise]);
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  } catch (e) {
    // When in sandbox or offline environment, MongoMemoryServer might fail to download binary
    console.warn('MongoMemoryServer initialization skipped:', (e as any)?.message);
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

import { User } from '@/server/models/User.js';
import { UserPreferences } from '@/server/models/UserPreferences.js';
import { RefreshToken } from '@/server/models/RefreshToken.js';
import { PrayerRecord } from '@/server/models/PrayerRecord.js';
import { QazaSummary } from '@/server/models/QazaSummary.js';
import { QazaLog } from '@/server/models/QazaLog.js';
import { PushSubscription } from '@/server/models/PushSubscription.js';
import { NotificationJob } from '@/server/models/NotificationJob.js';
import { NotificationLog } from '@/server/models/NotificationLog.js';
import { Bookmark } from '@/server/models/Bookmark.js';
import { ReadingProgress } from '@/server/models/ReadingProgress.js';
import { AzkarFavorite } from '@/server/models/AzkarFavorite.js';
import { FastingRecord } from '@/server/models/FastingRecord.js';
import { RamadanProgress } from '@/server/models/RamadanProgress.js';

beforeEach(async () => {
  if (mongoose.connection.readyState !== 1) return;
  await Promise.all([
    User.deleteMany({}),
    UserPreferences.deleteMany({}),
    RefreshToken.deleteMany({}),
    PrayerRecord.deleteMany({}),
    QazaSummary.deleteMany({}),
    QazaLog.deleteMany({}),
    PushSubscription.deleteMany({}),
    NotificationJob.deleteMany({}),
    NotificationLog.deleteMany({}),
    Bookmark.deleteMany({}),
    ReadingProgress.deleteMany({}),
    AzkarFavorite.deleteMany({}),
    FastingRecord.deleteMany({}),
    RamadanProgress.deleteMany({}),
  ]);
});
