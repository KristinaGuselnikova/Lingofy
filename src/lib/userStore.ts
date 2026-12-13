import type { Store } from '../types';

/** Старый общий ключ (до появления пользователей). */
export const LEGACY_KEY = 'lingofy:v1';

export function userDataKey(username: string): string {
  return `lingofy:v1:user:${username.toLowerCase()}`;
}

export function emptyStore(): Store {
  return { schemaVersion: 1, cards: [], groups: [], errors: [] };
}

export function loadUserStore(username: string): Store {
  try {
    const raw = window.localStorage.getItem(userDataKey(username));
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.schemaVersion === 1 &&
      Array.isArray(parsed.cards) &&
      Array.isArray(parsed.groups) &&
      Array.isArray(parsed.errors)
    ) {
      return parsed as Store;
    }
    return emptyStore();
  } catch {
    return emptyStore();
  }
}

export function saveUserStore(username: string, store: Store): boolean {
  try {
    window.localStorage.setItem(userDataKey(username), JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}
