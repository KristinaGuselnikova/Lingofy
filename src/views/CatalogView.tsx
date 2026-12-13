import { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Collapse,
  Divider,
  Group,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import CardViewer from '../components/CardViewer';
import PageHeader from '../components/PageHeader';
import { plural } from '../lib/plural';
import type { Card, Group as GroupModel } from '../types';

type Props = {
  groups: GroupModel[];
  cardsById: Map<string, Card>;
  onAddCard: (card: Card) => void;
  onBack: () => void;
};

export default function CatalogView({ groups, cardsById, onAddCard, onBack }: Props) {
  const [mode, setMode] = useState<'level' | 'theme'>('level');
  const [expanded, setExpanded] = useState<string[]>([]);
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});
  const [viewerGroup, setViewerGroup] = useState<GroupModel | null>(null);

  const PAGE_SIZE = 40;

  const visible = groups.filter((group) =>
    mode === 'level' ? Boolean(group.level) : Boolean(group.theme),
  );

  function wordsFor(group: GroupModel): Card[] {
    return group.cardIds
      .map((id) => cardsById.get(id))
      .filter((card): card is Card => Boolean(card));
  }

  function toggleGroup(groupId: string) {
    setExpanded((current) =>
      current.includes(groupId)
        ? current.filter((id) => id !== groupId)
        : [...current, groupId],
    );
  }

  return (
    <Stack gap="lg">
      <PageHeader
        title="Готовые группы"
        subtitle="Списки только для чтения. Слова можно добавлять в свои группы."
        onBack={onBack}
      />

      <SegmentedControl
        value={mode}
        onChange={(value) => setMode(value as 'level' | 'theme')}
        data={[
          { label: 'По уровням', value: 'level' },
          { label: 'По темам', value: 'theme' },
        ]}
        radius="xl"
        color="ink"
        w={{ base: '100%', sm: 'fit-content' }}
        styles={{ label: { paddingInline: 18 } }}
      />

      {visible.map((group) => {
        const words = wordsFor(group);
        const isOpen = expanded.includes(group.id);
        const limit = visibleCounts[group.id] ?? PAGE_SIZE;
        const shownWords = words.slice(0, limit);

        return (
          <Paper key={group.id} withBorder p="md">
            <Group justify="space-between" align="center" gap="sm" wrap="nowrap">
              <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
                <UnstyledButton
                  className="group-name"
                  onClick={() => {
                    if (words.length > 0) setViewerGroup(group);
                  }}
                >
                  <Group gap={4} wrap="nowrap">
                    <Title order={3} fz={17}>
                      {group.name}
                    </Title>
                    <Text c="dimmed" fz="xs" aria-hidden="true">
                      ↗
                    </Text>
                  </Group>
                </UnstyledButton>

                <Badge variant="default" radius="xl" fw={600}>
                  {plural(words.length, 'слово', 'слова', 'слов')}
                </Badge>
              </Group>

              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label={
                  isOpen
                    ? `Скрыть слова группы «${group.name}»`
                    : `Показать слова группы «${group.name}»`
                }
                onClick={() => toggleGroup(group.id)}
              >
                {isOpen ? '▾' : '▸'}
              </ActionIcon>
            </Group>

            <Collapse expanded={isOpen} keepMounted={false}>
              <Stack gap={0} pt="md">
                {shownWords.map((card, index) => (
                  <Box key={card.id}>
                    {index > 0 && <Divider />}
                    <Group
                      justify="space-between"
                      align="center"
                      gap="md"
                      py="xs"
                      wrap="nowrap"
                    >
                      <Group gap={8} wrap="wrap">
                        <Text fw={600}>{card.english}</Text>
                        <Text c="dimmed">{card.translation}</Text>
                      </Group>
                      <Button
                        variant="default"
                        className="soft-button"
                        size="compact-sm"
                        radius="md"
                        onClick={() => onAddCard(card)}
                      >
                        В группу
                      </Button>
                    </Group>
                  </Box>
                ))}

                {words.length > shownWords.length && (
                  <Group justify="space-between" align="center" pt="md">
                    <Text c="dimmed" fz="xs">
                      Показано {shownWords.length} из {words.length}
                    </Text>
                    <Button
                      variant="default"
                      size="compact-sm"
                      onClick={() =>
                        setVisibleCounts((current) => ({
                          ...current,
                          [group.id]: (current[group.id] ?? PAGE_SIZE) + PAGE_SIZE,
                        }))
                      }
                    >
                      Показать ещё
                    </Button>
                  </Group>
                )}
              </Stack>
            </Collapse>
          </Paper>
        );
      })}

      {viewerGroup && (
        <CardViewer
          title={viewerGroup.name}
          cards={wordsFor(viewerGroup)}
          onClose={() => setViewerGroup(null)}
          onAddCard={(card) => {
            setViewerGroup(null);
            onAddCard(card);
          }}
        />
      )}
    </Stack>
  );
}
