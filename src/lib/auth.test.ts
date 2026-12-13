import { beforeEach, describe, expect, it } from 'vitest';
import { getSession, loginUser, logoutUser, registerUser } from './auth';
import { emptyStore, loadUserStore, saveUserStore } from './userStore';

const PASSWORD = 'password1';

beforeEach(() => {
  window.localStorage.clear();
});

describe('регистрация и вход', () => {
  it('регистрирует пользователя и открывает сессию', () => {
    expect(registerUser('anna', PASSWORD)).toEqual({ ok: true, username: 'anna' });
    expect(getSession()).toBe('anna');
  });

  it('после выхода можно войти с верным паролем', () => {
    registerUser('anna', PASSWORD);
    logoutUser();
    expect(getSession()).toBeNull();
    expect(loginUser('anna', PASSWORD)).toEqual({ ok: true, username: 'anna' });
    expect(getSession()).toBe('anna');
  });

  it('граничный случай: неверный пароль и неизвестный пользователь отклоняются', () => {
    registerUser('anna', PASSWORD);
    logoutUser();
    expect(loginUser('anna', 'wrong-password').ok).toBe(false);
    expect(loginUser('nobody', PASSWORD).ok).toBe(false);
    expect(getSession()).toBeNull();
  });

  it('граничный случай: имя занято (без учёта регистра)', () => {
    registerUser('anna', PASSWORD);
    expect(registerUser('Anna', PASSWORD).ok).toBe(false);
  });

  it('граничный случай: слишком короткие имя и пароль', () => {
    expect(registerUser('ab', PASSWORD).ok).toBe(false);
    expect(registerUser('anna', '1234567').ok).toBe(false);
    expect(registerUser('anna', '12345678').ok).toBe(true);
  });

  it('сессия несуществующего пользователя не принимается', () => {
    window.localStorage.setItem('lingofy:session:v1', 'ghost');
    expect(getSession()).toBeNull();
  });
});

describe('изоляция данных пользователей', () => {
  it('второй аккаунт не видит записи первого', () => {
    registerUser('anna', PASSWORD);
    registerUser('boris', PASSWORD);
    const data = { ...emptyStore(), errors: ['x1'] };
    expect(saveUserStore('anna', data)).toBe(true);
    expect(loadUserStore('anna').errors).toEqual(['x1']);
    expect(loadUserStore('boris').errors).toEqual([]);
  });

  it('данные из версии без входа получает только первый пользователь', () => {
    const legacy = { ...emptyStore(), errors: ['old'] };
    window.localStorage.setItem('lingofy:v1', JSON.stringify(legacy));
    registerUser('anna', PASSWORD);
    registerUser('boris', PASSWORD);
    expect(loadUserStore('anna').errors).toEqual(['old']);
    expect(loadUserStore('boris').errors).toEqual([]);
  });
});
