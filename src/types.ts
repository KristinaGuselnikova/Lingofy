export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type CatalogWord = {
  id: string;
  english: string;
  translation: string;
  level: Level;
  theme: string;
  example: string;
};

export type Card = {
  id: string;
  english: string;
  translation: string;
  example?: string;
  createdAt: string;
  origin: 'user' | 'catalog';
};

export type Group = {
  id: string;
  name: string;
  kind: 'user' | 'catalog';
  cardIds: string[];
  level?: Level;
  theme?: string;
};

export type Store = {
  schemaVersion: 1;
  cards: Card[];
  groups: Group[];
  errors: string[];
};

export type Question = {
  /** Нормализованное английское слово — ключ вопроса. */
  key: string;
  english: string;
  /** Все правильные переводы этого слова. */
  accepted: string[];
  /** Карточки, которые представляют этот вопрос. */
  cardIds: string[];
  example?: string;
  options: string[];
};

export type AnswerRecord = {
  key: string;
  question: Question;
  chosen: string | null;
  correct: boolean;
};

export type TestScope = 'normal' | 'errors';

export type TestConfig =
  | { scope: 'normal'; groupIds: string[]; length: number }
  | { scope: 'errors' };

export type TestResult = {
  scope: TestScope;
  total: number;
  correct: number;
  skipped: number;
  wrong: Array<{ english: string; translations: string[] }>;
  config: TestConfig;
};
