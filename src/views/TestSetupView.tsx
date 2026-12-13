import { useMemo, useState } from 'react';
import {
  Accordion,
  Button,
  Checkbox,
  Group,
  Paper,
  Slider,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import PageHeader from '../components/PageHeader';
import { plural } from '../lib/plural';
import { buildUnits } from '../lib/questions';
import type { Card, Group as GroupModel } from '../types';

type Props = {
  ownGroups: GroupModel[];
  readyGroups: GroupModel[];
  cardsById: Map<string, Card>;
  onStart: (config: { groupIds: string[]; length: number }) => void;
  onBack: () => void;
  onGoLibrary: () => void;
};

const DEFAULT_LENGTH = 10;

export default function TestSetupView({
  ownGroups,
  readyGroups,
  cardsById,
  onStart,
  onBack,
  onGoLibrary,
}: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [length, setLength] = useState(DEFAULT_LENGTH);

  const groupsById = useMemo(
    () => new Map([...ownGroups, ...readyGroups].map((group) => [group.id, group])),
    [ownGroups, readyGroups],
  );

  const pool = useMemo(() => {
    const cards: Card[] = [];
    for (const groupId of selected) {
      const group = groupsById.get(groupId);
      if (!group) continue;
      for (const cardId of group.cardIds) {
        const card = cardsById.get(cardId);
        if (card) cards.push(card);
      }
    }
    return cards;
  }, [selected, groupsById, cardsById]);

  const available = useMemo(() => buildUnits(pool).length, [pool]);
  const effectiveLength = available === 0 ? 1 : Math.min(Math.max(length, 1), available);

  const levelGroups = readyGroups.filter((group) => Boolean(group.level));
  const themeGroups = readyGroups.filter((group) => Boolean(group.theme));

  function toggle(groupId: string, checked: boolean) {
    setSelected((current) =>
      checked
        ? [...current, groupId]
        : current.filter((id) => id !== groupId),
    );
  }

  function renderGroup(group: GroupModel) {
    const checked = selected.includes(group.id);

    return (
      <Checkbox.Card
        key={group.id}
        value={group.id}
        checked={checked}
        onChange={(next) => toggle(group.id, next)}
        radius="md"
        withBorder
        styles={{
          card: {
            padding: '10px 14px',
            borderColor: checked ? 'var(--lf-ink)' : 'var(--lf-line)',
            borderWidth: 1.5,
            background: checked ? 'var(--lf-lavender)' : 'var(--lf-paper)',
          },
        }}
      >
        <Group justify="space-between" gap="sm" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Checkbox.Indicator size="sm" />
            <Text fw={600} fz="sm">
              {group.name}
            </Text>
          </Group>
          <Text c="dimmed" fz="xs">
            {plural(group.cardIds.length, 'карточка', 'карточки', 'карточек')}
          </Text>
        </Group>
      </Checkbox.Card>
    );
  }

  return (
    <Stack gap="lg">
      <PageHeader
        title="Мини-тест"
        subtitle="Отметьте группы, из которых возьмутся вопросы."
        onBack={onBack}
      />

      <Paper withBorder p="lg">
        <Title order={2} fz={16} mb="md">
          Мои группы
        </Title>
        {ownGroups.length === 0 ? (
          <Stack gap="sm" align="flex-start">
            <Text c="dimmed" size="sm">
              Своих групп пока нет.
            </Text>
            <Button variant="default" onClick={onGoLibrary}>
              Создать группу
            </Button>
          </Stack>
        ) : (
          <Stack gap="xs">{ownGroups.map(renderGroup)}</Stack>
        )}
      </Paper>

      <Accordion multiple>
        <Accordion.Item value="levels">
          <Accordion.Control>Готовые группы по уровням</Accordion.Control>
          <Accordion.Panel>
            <Stack gap="xs">{levelGroups.map(renderGroup)}</Stack>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item value="themes">
          <Accordion.Control>Готовые группы по темам</Accordion.Control>
          <Accordion.Panel>
            <Stack gap="xs">{themeGroups.map(renderGroup)}</Stack>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>

      <Paper withBorder p="lg">
        <Stack gap="md">
          <Group justify="space-between" align="flex-end">
            <Text fw={600} fz="sm">
              Сколько вопросов?
            </Text>
            <Group gap={6} align="baseline">
              <Text className="questions-count">
                {available === 0 ? 0 : effectiveLength}
              </Text>
              <Text c="dimmed" fz="sm">
                из {available}
              </Text>
            </Group>
          </Group>

          <Slider
            min={1}
            max={Math.max(available, 1)}
            value={effectiveLength}
            onChange={(value) => setLength(value)}
            disabled={available === 0}
            label={null}
            aria-label="Количество вопросов"
          />

          <Text c="dimmed" fz="xs">
            Доступно: {plural(available, 'слово', 'слова', 'слов')}. Ползунок ограничен
            выбранными группами.
          </Text>

          <Button
            fullWidth
            disabled={available === 0}
            onClick={() => onStart({ groupIds: selected, length: effectiveLength })}
          >
            {available === 0 ? 'Сначала выберите группы' : 'Начать тест'}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
