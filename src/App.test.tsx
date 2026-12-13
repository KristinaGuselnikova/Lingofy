import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const USERS_KEY = 'lingofy:users:v1';
const SESSION_KEY = 'lingofy:session:v1';
const USER_DATA_KEY = 'lingofy:v1:user:tester';

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem(
    USERS_KEY,
    JSON.stringify([
      { username: 'tester', passwordHash: 'x', createdAt: '2026-01-01T00:00:00.000Z' },
    ]),
  );
  window.localStorage.setItem(SESSION_KEY, 'tester');
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
});

function addCard(english: string, translation: string) {
  fireEvent.change(screen.getByLabelText('Слово на английском'), {
    target: { value: english },
  });
  fireEvent.change(screen.getByLabelText('Перевод'), { target: { value: translation } });
  fireEvent.click(screen.getByRole('button', { name: 'Добавить карточку' }));
}

describe('LingoFy — основной сценарий', () => {
  it('группа → карточки → тест → итог → ошибки → повтор', () => {
    render(<App />);

    // Главная
    expect(screen.getByText('Слово дня')).toBeTruthy();

    // Библиотека: создаём группу
    fireEvent.click(screen.getByRole('button', { name: /Моя библиотека/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Создать группу' }));
    fireEvent.change(screen.getByLabelText('Название группы'), {
      target: { value: 'Мои слова' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Создать' }));

    expect(screen.getByRole('button', { name: 'Мои слова' })).toBeTruthy();

    // Добавляем четыре карточки
    addCard('apple', 'яблоко');
    addCard('house', 'дом');
    addCard('book', 'книга');
    addCard('dog', 'собака');

    expect(screen.getByText('apple')).toBeTruthy();
    expect(screen.getByText('собака')).toBeTruthy();

    // Возвращаемся на главную и запускаем тест
    fireEvent.click(screen.getByRole('button', { name: /На главную/ }));
    fireEvent.click(screen.getByRole('button', { name: /Пройти мини-тест/ }));

    fireEvent.click(screen.getByRole('checkbox', { name: /Мои слова/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Начать тест' }));

    expect(screen.getByText('Вопрос 1 из 4')).toBeTruthy();

    // Пропускаем все вопросы: пропуск считается ошибкой
    for (let index = 0; index < 4; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Пропустить' }));
    }

    // Итог
    expect(screen.getByText('Результат теста')).toBeTruthy();
    expect(document.querySelector('.score')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('0 / 4');
    expect(screen.getAllByText(/Правильный перевод/)).toHaveLength(4);

    // Ошибки попали в отдельный список
    fireEvent.click(screen.getByRole('button', { name: 'На главную' }));
    expect(screen.getByText('4 слова в списке')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Работа над ошибками/ }));
    expect(screen.getByRole('heading', { name: 'Работа над ошибками' })).toBeTruthy();

    // Повторное прохождение теста по ошибкам
    fireEvent.click(screen.getByRole('button', { name: 'Тест по ошибкам' }));
    expect(screen.getByText('Вопрос 1 из 4')).toBeTruthy();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Выйти' }));
    expect(screen.getByRole('button', { name: /Моя библиотека/ })).toBeTruthy();
  });

  it('восстанавливает данные из localStorage после перезагрузки', async () => {
    window.localStorage.setItem(
      USER_DATA_KEY,
      JSON.stringify({
        schemaVersion: 1,
        cards: [
          {
            id: 'u1',
            english: 'apple',
            translation: 'яблоко',
            createdAt: '2026-01-01T00:00:00.000Z',
            origin: 'user',
          },
        ],
        groups: [{ id: 'g1', name: 'Мои слова', kind: 'user', cardIds: ['u1'] }],
        errors: ['u1'],
      }),
    );

    render(<App />);

    expect(screen.getByText('1 слово в списке')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Моя библиотека/ }));
    fireEvent.click(
      screen.getByRole('button', { name: /Показать слова группы «Мои слова»/ }),
    );
    expect(await screen.findByText('apple')).toBeTruthy();
  });
});
