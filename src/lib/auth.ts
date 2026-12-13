import { LEGACY_KEY, userDataKey } from './userStore';

const USERS_KEY = 'lingofy:users:v1';
const SESSION_KEY = 'lingofy:session:v1';

export const MIN_PASSWORD_LENGTH = 8;

type UserRecord = { username: string; passwordHash: string; createdAt: string };

export type AuthResult = { ok: true; username: string } | { ok: false; error: string };

const fail = (error: string): AuthResult => ({ ok: false, error });

function readUsers(): UserRecord[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is UserRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as UserRecord).username === 'string' &&
        typeof (item as UserRecord).passwordHash === 'string',
    );
  } catch {
    return [];
  }
}

function writeUsers(users: UserRecord[]): boolean {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
}

/** ЗАГЛУШКА: простой хэш для прототипа. Это не защита паролей (см. SECURITY.md). */
function mockHash(username: string, password: string): string {
  const text = `${username.toLowerCase()}:${password}`;
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(16);
}

function setSession(username: string) {
  try {
    window.localStorage.setItem(SESSION_KEY, username);
  } catch {
    /* хранилище недоступно: вход будет действовать до перезагрузки */
  }
}

export function registerUser(rawName: string, password: string): AuthResult {
  const username = rawName.trim();
  if (username.length < 3 || username.length > 24) {
    return fail('Имя должно быть от 3 до 24 символов');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return fail(`Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов`);
  }

  const users = readUsers();
  if (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
    return fail('Такое имя уже занято');
  }

  // Первый пользователь забирает данные, накопленные до появления входа.
  try {
    if (users.length === 0) {
      const legacy = window.localStorage.getItem(LEGACY_KEY);
      if (legacy) window.localStorage.setItem(userDataKey(username), legacy);
    }
  } catch {
    /* ничего страшного: начнём с пустых данных */
  }

  const next: UserRecord[] = [
    ...users,
    {
      username,
      passwordHash: mockHash(username, password),
      createdAt: new Date().toISOString(),
    },
  ];
  if (!writeUsers(next)) return fail('Не удалось сохранить данные в браузере');

  setSession(username);
  return { ok: true, username };
}

export function loginUser(rawName: string, password: string): AuthResult {
  const username = rawName.trim();
  const user = readUsers().find(
    (candidate) => candidate.username.toLowerCase() === username.toLowerCase(),
  );
  if (!user || user.passwordHash !== mockHash(user.username, password)) {
    return fail('Неверное имя или пароль');
  }
  setSession(user.username);
  return { ok: true, username: user.username };
}

export function getSession(): string | null {
  try {
    const name = window.localStorage.getItem(SESSION_KEY);
    if (!name) return null;
    return readUsers().some((user) => user.username === name) ? name : null;
  } catch {
    return null;
  }
}

export function logoutUser(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}
