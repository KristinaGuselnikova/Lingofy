import type { Card, Question } from '../types';
import { normalize } from './text';

type Unit = {
  key: string;
  english: string;
  translations: string[];
  cardIds: string[];
  example?: string;
};

/** Объединяет карточки в вопросы по английскому слову. */
export function buildUnits(cards: Card[]): Unit[] {
  const units = new Map<string, Unit>();
  for (const card of cards) {
    const key = normalize(card.english);
    const existing = units.get(key);
    if (existing) {
      if (!existing.translations.some((translation) => normalize(translation) === normalize(card.translation))) {
        existing.translations.push(card.translation);
      }
      if (!existing.cardIds.includes(card.id)) existing.cardIds.push(card.id);
      continue;
    }
    units.set(key, {
      key,
      english: card.english,
      translations: [card.translation],
      cardIds: [card.id],
      example: card.example,
    });
  }
  return [...units.values()];
}

/** Перемешивает копию массива. */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

/**
 * Собирает вопросы теста.
 * Варианты: правильный перевод + до трёх неправильных из выбранных групп,
 * при нехватке — из fallbackCards (каталог и библиотека).
 */
export function buildQuestions(
  selectedCards: Card[],
  count: number,
  fallbackCards: Card[],
  random: () => number = Math.random,
): Question[] {
  const units = buildUnits(selectedCards);
  const fallbackUnits = buildUnits(fallbackCards);
  const limit = Math.min(Math.max(Math.floor(count), 0), units.length);

  return shuffle(units, random)
    .slice(0, limit)
    .map((unit) => {
      const accepted = new Set(unit.translations.map(normalize));
      const pool: string[] = [];
      const seen = new Set<string>();

      const addTranslation = (translation: string) => {
        const key = normalize(translation);
        if (!key || accepted.has(key) || seen.has(key)) return;
        seen.add(key);
        pool.push(translation);
      };

      for (const other of shuffle(units, random)) {
        if (other.key !== unit.key) other.translations.forEach(addTranslation);
      }
      for (const other of shuffle(fallbackUnits, random)) {
        if (other.key !== unit.key) other.translations.forEach(addTranslation);
      }

      const distractors = shuffle(pool, random).slice(0, 3);
      const correct = unit.translations[0];
      const options = shuffle([correct, ...distractors], random);

      return {
        key: unit.key,
        english: unit.english,
        accepted: [...unit.translations],
        cardIds: [...unit.cardIds],
        example: unit.example,
        options,
      };
    });
}

export function isAnswerCorrect(question: Question, option: string | null): boolean {
  if (!option) return false;
  return question.accepted.some((translation) => normalize(translation) === normalize(option));
}
