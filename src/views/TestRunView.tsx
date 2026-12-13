import { Button, Group, Progress, Stack, Text, Title } from '@mantine/core';
import type { Question } from '../types';

type Props = {
  question: Question;
  index: number;
  total: number;
  selected: string | null;
  onSelect: (option: string) => void;
  onAnswer: () => void;
  onSkip: () => void;
  onExit: () => void;
};

export default function TestRunView({
  question,
  index,
  total,
  selected,
  onSelect,
  onAnswer,
  onSkip,
  onExit,
}: Props) {
  return (
    <Stack gap="md">
      <Group justify="space-between" align="center">
        <Text fz={11} fw={600} tt="uppercase" lts="0.14em" c="dimmed">
          Вопрос {index + 1} из {total}
        </Text>
        <Button variant="default" size="compact-sm" onClick={onExit}>
          Выйти
        </Button>
      </Group>

      <Progress
        value={((index + 1) / total) * 100}
        size={8}
        radius="xl"
        aria-label="Прогресс теста"
      />

      <Title order={1} className="question-word" fw={400} ta="center" my="lg">
        {question.english}
      </Title>

      <Stack gap="sm">
        {question.options.map((option) => {
          const isSelected = selected === option;
          return (
            <Button
              key={option}
              variant="default"
              size="lg"
              radius="md"
              fullWidth
              justify="flex-start"
              className="option-button"
              styles={{
                root: isSelected
                  ? {
                      background: 'var(--lf-ink)',
                      color: 'var(--lf-paper)',
                      borderColor: 'var(--lf-ink)',
                    }
                  : undefined,
              }}
              onClick={() => onSelect(option)}
            >
              {option}
            </Button>
          );
        })}
      </Stack>

      <Group grow mt="lg">
        <Button variant="default" onClick={onSkip}>
          Пропустить
        </Button>
        <Button onClick={onAnswer} disabled={!selected}>
          Ответить
        </Button>
      </Group>
    </Stack>
  );
}
