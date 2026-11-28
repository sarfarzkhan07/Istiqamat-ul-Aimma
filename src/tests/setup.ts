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
