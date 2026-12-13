import { Badge, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import PageHeader from '../components/PageHeader';
import { plural } from '../lib/plural';
import type { Card } from '../types';

type Props = {
  cards: Card[];
  onStart: () => void;
  onBack: () => void;
  onGoLibrary: () => void;
};

export default function ErrorsView({ cards, onStart, onBack, onGoLibrary }: Props) {
  return (
    <Stack gap="lg">
      <PageHeader
        title="Работа над ошибками"
        subtitle="Слова, в которых вы ошиблись. Правильный ответ в тесте убирает слово из списка."
        onBack={onBack}
      />

      {cards.length === 0 ? (
        <Paper withBorder p="xl">
          <Stack align="center" gap="sm">
            <Title order={2} fz={22} ta="center">
              Ошибок пока нет
            </Title>
            <Text c="dimmed" size="sm" ta="center" maw={460}>
              Список заполнится, если в мини-тесте ответить неправильно или пропустить вопрос.
            </Text>
            <Button variant="default" onClick={onGoLibrary}>
              Перейти в библиотеку
            </Button>
          </Stack>
        </Paper>
      ) : (
        <>
          <Button fullWidth onClick={onStart}>
            Тест по ошибкам
          </Button>

          <Group justify="space-between" align="center">
            <Text c="dimmed" size="sm">
              В списке {plural(cards.length, 'слово', 'слова', 'слов')}. Их можно
              повторить отдельным тестом.
            </Text>
            <Badge variant="default" radius="xl" fw={600} tt="none">
              {cards.length}
            </Badge>
          </Group>

          <Stack gap="sm">
            {cards.map((card) => (
              <Paper key={card.id} withBorder p="md">
                <Text fw={700}>{card.english}</Text>
                <Text c="dimmed">{card.translation}</Text>
              </Paper>
            ))}
          </Stack>
        </>
      )}
    </Stack>
  );
}
