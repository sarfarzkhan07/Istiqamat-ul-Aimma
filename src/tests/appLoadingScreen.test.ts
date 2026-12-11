import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

const ROOT = path.resolve(__dirname, '../..');

describe('AppLoadingScreen & Fast Smooth Splash Transition', () => {
  const loaderSource = fs.readFileSync(
    path.join(ROOT, 'src/components/common/AppLoadingScreen.tsx'),
    'utf8'
  );
  const clientAppSource = fs.readFileSync(path.join(ROOT, 'src/app/ClientApp.tsx'), 'utf8');

  it('removes Arabic/Urdu script from the app loading screen', () => {
    expect(loaderSource).not.toMatch(/[\u0600-\u06FF]/);
    expect(loaderSource).not.toContain('sanctuary-loader-bismillah');
    expect(loaderSource).toContain('Istiqamat ul Aimma');
  });

  it('uses a fast and smooth splash transition in ClientApp', () => {
    const minMatch = clientAppSource.match(/MIN_SPLASH_MS\s*=\s*(\d+)/);
    const fadeMatch = clientAppSource.match(/FADE_OUT_MS\s*=\s*(\d+)/);
    expect(minMatch).not.toBeNull();
    expect(fadeMatch).not.toBeNull();
    expect(Number(minMatch![1])).toBeLessThanOrEqual(400);
    expect(Number(fadeMatch![1])).toBeLessThanOrEqual(300);
  });
});
