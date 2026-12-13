import { Badge, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import type { TestResult } from '../types';

type Props = {
  result: TestResult;
  hasErrors: boolean;
  onRestart: () => void;
  onErrors: () => void;
  onHome: () => void;
};

export default function ResultView({
  result,
  hasErrors,
  onRestart,
  onErrors,
  onHome,
}: Props) {
  const showRestart = result.scope === 'normal' || hasErrors;
  const showErrorsButton = result.scope === 'normal' && hasErrors;

  return (
    <Paper withBorder p={{ base: 'lg', sm: 'xl' }}>
      <Stack gap="sm" align="center">
        <Group gap={8} justify="center">
          <Text fz={11} fw={700} tt="uppercase" lts="0.16em" c="dimmed">
            Результат теста
          </Text>
          <Text component="span" className="result__spark" aria-hidden="true">
            ✦
          </Text>
        </Group>

        <Title order={1} className="score" fw={400} m={0} ta="center">
          {result.correct}
          <Text span className="score__total">
            {' '}
            / {result.total}
          </Text>
        </Title>

        <Text c="dimmed">верных ответов</Text>
        {result.skipped > 0 && (
          <Text c="dimmed" size="sm" ta="center">
            Пропущено: {result.skipped}. Пропущенные вопросы считаются ошибкой.
          </Text>
        )}

        <Stack gap="sm" w="100%" mt="md">
          {showRestart && <Button onClick={onRestart}>Пройти заново</Button>}
          {showErrorsButton && (
            <Button variant="default" className="soft-button" onClick={onErrors}>
              Работа над ошибками
            </Button>
          )}
          <Button variant="default" onClick={onHome}>
            На главную
          </Button>
        </Stack>

        {result.wrong.length > 0 ? (
          <Stack gap="xs" w="100%" mt="md">
            <Group justify="space-between" align="center">
              <Title order={2} fz={16}>
                Слова с ошибками
              </Title>
              <Badge variant="default" radius="xl" fw={600} tt="none">
                {result.wrong.length}
              </Badge>
            </Group>
            {result.wrong.map((word) => (
              <Paper
                key={word.english}
                p="sm"
                style={{ background: 'var(--lf-blush)' }}
              >
                <Text fw={700}>{word.english}</Text>
                <Text size="sm" c="dimmed">
                  Правильный перевод: {word.translations.join(' / ')}
                </Text>
              </Paper>
            ))}
          </Stack>
        ) : (
          <Text c="dimmed" size="sm" mt="md">
            Ошибок нет — отличная работа!
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
