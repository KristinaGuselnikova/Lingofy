import { describe, expect, it } from 'vitest';
import { catalogGroups, catalogWords, getWordOfDay } from './catalog';

describe('каталог', () => {
  it('содержит большой словарь уровней A1–C2', () => {
    expect(catalogWords.length).toBeGreaterThan(5000);
    expect(new Set(catalogWords.map((word) => word.level))).toEqual(
      new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
    );
  });

  it('у каждой карточки есть слово, перевод, уровень и тема', () => {
    for (const word of catalogWords) {
      expect(word.english.length).toBeGreaterThan(0);
      expect(word.translation.length).toBeGreaterThan(0);
      expect(word.level.length).toBeGreaterThan(0);
      expect(word.theme.length).toBeGreaterThan(0);
    }
    expect(new Set(catalogWords.map((word) => word.id)).size).toBe(catalogWords.length);
  });

  it('строит группы по уровням и темам', () => {
    expect(catalogGroups.filter((group) => group.level)).toHaveLength(6);
    expect(catalogGroups.filter((group) => group.theme).length).toBeGreaterThanOrEqual(15);
  });

  it('слово дня стабильно в течение дня и меняется на следующий', () => {
    const morning = new Date(2026, 10, 11, 9, 0, 0);
    const lateEvening = new Date(2026, 10, 11, 23, 59, 0);
    const nextDay = new Date(2026, 10, 12, 0, 0, 0);

    expect(getWordOfDay(morning)).toBe(getWordOfDay(lateEvening));
    expect(getWordOfDay(nextDay)).not.toBe(getWordOfDay(morning));
  });
});
