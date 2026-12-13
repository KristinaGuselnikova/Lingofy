import type { ReactNode } from 'react';
import {
  Box,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { plural } from '../lib/plural';
import type { CatalogWord } from '../types';

type Props = {
  wordOfDay: CatalogWord;
  wordAdded: boolean;
  cardCount: number;
  groupCount: number;
  errorCount: number;
  onOpenLibrary: () => void;
  onOpenCatalog: () => void;
  onStartTest: () => void;
  onOpenErrors: () => void;
  onAddWordOfDay: () => void;
};

export default function HomeView({
  wordOfDay,
  wordAdded,
  cardCount,
  groupCount,
  errorCount,
  onOpenLibrary,
  onOpenCatalog,
  onStartTest,
  onOpenErrors,
  onAddWordOfDay,
}: Props) {
  return (
    <Stack gap="lg">
      <Paper className="hero" p={{ base: 'lg', sm: 'xl' }}>
        <Box className="hero__watermark" aria-hidden="true">
          Aa
        </Box>

        <Group gap={8} pos="relative" style={{ zIndex: 1 }}>
          <Box className="hero__dot" aria-hidden="true" />
          <Text fz={11} fw={700} tt="uppercase" lts="0.16em">
            Слово дня
          </Text>
        </Group>

        <Title order={1} className="hero__word" fw={400}>
          {wordOfDay.english}
        </Title>
        <Text className="hero__translation">{wordOfDay.translation}</Text>
        {wordOfDay.example && <Text className="hero__example">«{wordOfDay.example}»</Text>}

        <Button mt="lg" onClick={onAddWordOfDay} disabled={wordAdded} pos="relative" style={{ zIndex: 1 }}>
          {wordAdded ? 'Уже в библиотеке' : 'Добавить в мою группу'}
        </Button>
      </Paper>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <ActionCard
          tone="butter"
          title="Моя библиотека"
          meta={`${plural(cardCount, 'карточка', 'карточки', 'карточек')} · ${plural(
            groupCount,
            'группа',
            'группы',
            'групп',
          )}`}
          onClick={onOpenLibrary}
          icon={<BookIcon />}
        />
        <ActionCard
          tone="sky"
          title="Готовые группы"
          meta="Слова по уровням A1–C2 и темам"
          onClick={onOpenCatalog}
          icon={<GridIcon />}
        />
        <ActionCard
          tone="sage"
          title="Пройти мини-тест"
          meta="Выберите группы и длину теста"
          onClick={onStartTest}
          icon={<CheckIcon />}
        />
        <ActionCard
          tone="blush"
          title="Работа над ошибками"
          meta={`${plural(errorCount, 'слово', 'слова', 'слов')} в списке`}
          onClick={onOpenErrors}
          icon={<RefreshIcon />}
          danger
        />
      </SimpleGrid>
    </Stack>
  );
}

type ActionCardProps = {
  tone: 'butter' | 'sky' | 'sage' | 'blush';
  title: string;
  meta: string;
  onClick: () => void;
  icon: ReactNode;
  danger?: boolean;
};

function ActionCard({ tone, title, meta, onClick, icon, danger }: ActionCardProps) {
  return (
    <UnstyledButton
      className={`action-card action-card--${tone}${danger ? ' action-card--danger' : ''}`}
      onClick={onClick}
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap" w="100%">
        <ThemeIcon variant="outline" radius="xl" size={44} className="action-card__icon">
          {icon}
        </ThemeIcon>
        <Text component="span" aria-hidden="true" fz={18} c="rgba(23, 19, 15, 0.55)">
          ↗
        </Text>
      </Group>

      <Stack gap={4} mt="md" align="flex-start">
        <Text fw={700} fz={19} lh={1.2} lts="-0.03em">
          {title}
        </Text>
        <Text fz={13} c="rgba(23, 19, 15, 0.62)">
          {meta}
        </Text>
      </Stack>
    </UnstyledButton>
  );
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  width: 22,
  height: 22,
} as const;

function BookIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 5.2A2.2 2.2 0 0 1 6.2 3H20v15.5H6.6A2.6 2.6 0 0 0 4 21V5.2Z" />
      <path d="M4 18.6A2.6 2.6 0 0 1 6.6 16H20" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg {...iconProps}>
      <rect x="4" y="4" width="7" height="7" rx="2" />
      <rect x="13" y="4" width="7" height="7" rx="2" />
      <rect x="4" y="13" width="7" height="7" rx="2" />
      <rect x="13" y="13" width="7" height="7" rx="2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.3 12.2 2.4 2.4 4.9-5.1" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg {...iconProps}>
      <path d="M20 11a8 8 0 1 0-2.4 5.7" />
      <path d="M20 4.5V11h-6.5" />
    </svg>
  );
}
