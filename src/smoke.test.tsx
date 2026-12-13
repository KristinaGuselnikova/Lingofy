import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import App from './App';

if (typeof globalThis.ResizeObserver === 'undefined') {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('smoke: приложение запускается', () => {
  it('с сохранённой сессией показывает главную со словом дня', () => {
    window.localStorage.setItem(
      'lingofy:users:v1',
      JSON.stringify([
        { username: 'smoke', passwordHash: 'x', createdAt: '2026-01-01T00:00:00.000Z' },
      ]),
    );
    window.localStorage.setItem('lingofy:session:v1', 'smoke');
    render(<App />);
    expect(screen.getByText('Слово дня')).toBeTruthy();
  });

  it('без входа показывает экран входа', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Войти' })).toBeTruthy();
  });
});
