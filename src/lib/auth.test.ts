import { beforeEach, describe, expect, it } from 'vitest';
import { getSession, loginUser, logoutUser, registerUser } from './auth';
import { emptyStore, loadUserStore, saveUserStore } from './userStore';

beforeEach(() => {
  window.localStorage.clear();
});

describe('авторизация-заглушка', () => {
  it('регистрирует пользователя и открывает сессию', () => {
    expect(registerUser('anna', '1234')).toEqual({ ok: true, username: 'anna' });
    expect(getSession()).toBe('anna');
  });

  it('не даёт занять чужое имя и отклоняет неверный пароль', () => {
    registerUser('anna', '1234');
    logoutUser();
    expect(registerUser('Anna', '5678').ok).toBe(false);
    expect(loginUser('anna', 'wrong').ok).toBe(false);
    expect(loginUser('anna', '1234').ok).toBe(true);
  });

  it('хранит данные каждого пользователя отдельно и сохраняет их', () => {
    registerUser('anna', '1234');
    registerUser('boris', '1234');
    const data = { ...emptyStore(), errors: ['x1'] };
    expect(saveUserStore('anna', data)).toBe(true);
    expect(loadUserStore('anna').errors).toEqual(['x1']);
    expect(loadUserStore('boris').errors).toEqual([]);
  });
});
