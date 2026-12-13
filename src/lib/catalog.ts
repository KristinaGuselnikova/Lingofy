import catalogData from '../data/catalog.json';
import type { Card, CatalogWord, Group, Level } from '../types';

const data = catalogData as unknown as { words: CatalogWord[] };

export const catalogWords: CatalogWord[] = data.words;

export const catalogCards: Card[] = catalogWords.map((word) => ({
  id: word.id,
  english: word.english,
  translation: word.translation,
  example: word.example,
  createdAt: '2026-01-01T00:00:00.000Z',
  origin: 'catalog',
}));

export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const THEMES = [
  'Еда',
  'Путешествия',
  'Работа',
  'Технологии',
  'Здоровье',
  'Природа',
  'Дом',
  'Учёба',
  'Люди',
  'Общество',
  'Город',
  'Транспорт',
  'Спорт',
  'Искусство',
  'Эмоции',
  'Действия',
  'Качества',
  'Разное',
];

export const catalogGroups: Group[] = [
  ...LEVELS.map((level) => ({
    id: `catalog:level:${level}`,
    name: `Уровень ${level}`,
    kind: 'catalog' as const,
    cardIds: catalogWords.filter((word) => word.level === level).map((word) => word.id),
    level,
  })),
  ...THEMES.map((theme) => ({
    id: `catalog:theme:${theme}`,
    name: theme,
    kind: 'catalog' as const,
    cardIds: catalogWords.filter((word) => word.theme === theme).map((word) => word.id),
    theme,
  })),
].filter((group) => group.cardIds.length > 0);

/**
 * Слово дня: детерминированно зависит от локальной даты.
 * В рамках одного дня не меняется, новое появляется в 00:00.
 */
export function getWordOfDay(now: Date = new Date()): CatalogWord {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayNumber = Math.floor(midnight / 86_400_000);
  const index =
    ((dayNumber % catalogWords.length) + catalogWords.length) % catalogWords.length;
  return catalogWords[index];
}
