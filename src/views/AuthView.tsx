import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  PasswordInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { loginUser, registerUser } from '../lib/auth';

type Props = { onAuth: (username: string) => void };

export default function AuthView({ onAuth }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (mode === 'register' && password !== repeat) {
      setError('Пароли не совпадают');
      return;
    }
    const result =
      mode === 'login' ? loginUser(username, password) : registerUser(username, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onAuth(result.username);
  }

  return (
    <Container size={440} py={60} px={15} className="app-shell">
      <Box className="screen">
        <Text className="logo__word" ta="center" mb="lg">
          LingoFy
        </Text>

        <Paper withBorder p="xl" shadow="sm">
          <form onSubmit={submit}>
            <Stack gap="md">
              <SegmentedControl
                fullWidth
                value={mode}
                onChange={(value) => {
                  setMode(value as 'login' | 'register');
                  setError(null);
                }}
                data={[
                  { label: 'Вход', value: 'login' },
                  { label: 'Регистрация', value: 'register' },
                ]}
              />

              <TextInput
                label="Имя пользователя"
                value={username}
                onChange={(event) => setUsername(event.currentTarget.value)}
                autoComplete="username"
                required
              />
              <PasswordInput
                label="Пароль"
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              {mode === 'register' && (
                <PasswordInput
                  label="Повторите пароль"
                  value={repeat}
                  onChange={(event) => setRepeat(event.currentTarget.value)}
                  autoComplete="new-password"
                  required
                />
              )}

              {error && (
                <Alert color="red" variant="light" role="alert">
                  {error}
                </Alert>
              )}

              <Button type="submit" fullWidth>
                {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
              </Button>

              <Text size="xs" c="dimmed" ta="center">
                Прототип: аккаунты и данные хранятся только в этом браузере.
              </Text>
            </Stack>
          </form>
        </Paper>
      </Box>
    </Container>
  );
}
