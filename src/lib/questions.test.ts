import { describe, expect, it } from 'vitest';
import type { Card } from '../types';
import { buildQuestions, buildUnits, isAnswerCorrect } from './questions';
import { findCard } from './store';
import { normalize } from './text';

function card(id: string, english: string, translation: string): Card {
  return {
    id,
    english,
    translation,
    createdAt: '2026-01-01T00:00:00.000Z',
    origin: 'user',
  };
}

describe('normalize', () => {
  it('приводит слово к единому виду', () => {
    expect(normalize('  Apple  ')).toBe('apple');
    expect(normalize('зелёный   чай')).toBe('зелёный чай');
  });
});

describe('findCard', () => {
  it('находит карточку по паре слово-перевод без учёта регистра и пробелов', () => {
    const cards = [card('1', 'apple', 'яблоко')];
    expect(findCard(cards, '  APPLE ', ' ЯБЛОКО ')).toBe(cards[0]);
  });

  it('не считает дублем то же слово с другим переводом', () => {
    const cards = [card('1', 'apple', 'яблоко')];
    expect(findCard(cards, 'apple', 'яблочный')).toBeUndefined();
  });
});

describe('buildUnits', () => {
  it('объединяет одинаковые слова в один вопрос', () => {
    const units = buildUnits([
      card('1', 'apple', 'яблоко'),
      card('2', 'Apple', 'яблочко'),
    ]);
    expect(units).toHaveLength(1);
    expect(units[0].translations).toEqual(['яблоко', 'яблочко']);
    expect(units[0].cardIds).toEqual(['1', '2']);
  });
});

describe('buildQuestions', () => {
  const pool = [
    card('1', 'apple', 'яблоко'),
    card('2', 'house', 'дом'),
    card('3', 'book', 'книга'),
    card('4', 'dog', 'собака'),
  ];
  const fallback = [
    ...pool,
    card('5', 'water', 'вода'),
    card('6', 'tree', 'дерево'),
    card('7', 'sun', 'солнце'),
  ];

  it('не создаёт больше вопросов, чем уникальных слов', () => {
    const questions = buildQuestions(pool, 10, fallback);
    expect(questions).toHaveLength(4);
  });

  it('ограничивает длину теста и не повторяет слова', () => {
    const questions = buildQuestions(pool, 2, fallback);
    expect(questions).toHaveLength(2);
    expect(new Set(questions.map((question) => question.key)).size).toBe(2);
  });

  it('в каждом вопросе 4 варианта, правильный перевод входит в них', () => {
    const questions = buildQuestions(pool, 4, fallback);
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options.map(normalize)).size).toBe(4);
      expect(question.options.some((option) => isAnswerCorrect(question, option))).toBe(true);
    }
  });

  it('считает правильными все переводы одного слова', () => {
    const synonyms = [
      card('1', 'car', 'машина'),
      card('2', 'car', 'автомобиль'),
      card('3', 'house', 'дом'),
    ];
    const questions = buildQuestions(synonyms, 2, fallback);
    const question = questions.find((candidate) => candidate.key === 'car')!;
    expect(question.accepted).toEqual(['машина', 'автомобиль']);
    expect(isAnswerCorrect(question, 'машина')).toBe(true);
    expect(isAnswerCorrect(question, 'автомобиль')).toBe(true);
    expect(isAnswerCorrect(question, 'дом')).toBe(false);
    expect(isAnswerCorrect(question, null)).toBe(false);
  });
});
