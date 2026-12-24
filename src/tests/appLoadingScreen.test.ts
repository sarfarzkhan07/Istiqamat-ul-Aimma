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

  it('does not render a splash loading overlay in ClientApp on refresh', () => {
    expect(clientAppSource).not.toContain('AppLoadingScreen');
    expect(clientAppSource).not.toContain('sanctuary-splash-overlay');
    expect(clientAppSource).toContain('loading: () => null');
  });
});
