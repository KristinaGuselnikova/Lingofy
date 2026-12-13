import type { Card, Group, Store } from '../types';
import { normalize } from './text';

export const STORAGE_KEY = 'lingofy:v1';

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function emptyStore(): Store {
  return { schemaVersion: 1, cards: [], groups: [], errors: [] };
}

function isCard(value: unknown): value is Card {
  if (!value || typeof value !== 'object') return false;
  const card = value as Partial<Card>;
  return (
    typeof card.id === 'string' &&
    typeof card.english === 'string' &&
    typeof card.translation === 'string' &&
    (card.origin === 'user' || card.origin === 'catalog')
  );
}

function isGroup(value: unknown): value is Group {
  if (!value || typeof value !== 'object') return false;
  const group = value as Partial<Group>;
  return (
    typeof group.id === 'string' &&
    typeof group.name === 'string' &&
    group.kind === 'user' &&
    Array.isArray(group.cardIds) &&
    group.cardIds.every((id) => typeof id === 'string')
  );
}

/** Читает состояние из localStorage. При любой поломке возвращает пустое состояние. */
export function loadStore(): Store {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<Store>;
    if (!parsed || typeof parsed !== 'object') return emptyStore();
    return {
      schemaVersion: 1,
      cards: Array.isArray(parsed.cards) ? parsed.cards.filter(isCard) : [],
      groups: Array.isArray(parsed.groups) ? parsed.groups.filter(isGroup) : [],
      errors: Array.isArray(parsed.errors)
        ? parsed.errors.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return emptyStore();
  }
}

/** Сохраняет состояние. Возвращает false, если браузер не дал записать данные. */
export function saveStore(store: Store): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

/** Ищет карточку по паре «английское слово + перевод» с нормализацией. */
export function findCard(cards: Card[], english: string, translation: string): Card | undefined {
  const wantedEnglish = normalize(english);
  const wantedTranslation = normalize(translation);
  return cards.find(
    (card) =>
      normalize(card.english) === wantedEnglish &&
      normalize(card.translation) === wantedTranslation,
  );
}

/** Превращает список id ошибок в карточки, по одной на каждое уникальное слово. */
export function resolveCards(ids: string[], cardsById: Map<string, Card>): Card[] {
  const seen = new Set<string>();
  const result: Card[] = [];
  for (const id of ids) {
    const card = cardsById.get(id);
    if (!card) continue;
    const key = normalize(card.english);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(card);
  }
  return result;
}
