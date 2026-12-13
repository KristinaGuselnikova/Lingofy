import { useState } from 'react';
import {
  ActionIcon,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import type { Card } from '../types';

type Props = {
  title: string;
  cards: Card[];
  initialIndex?: number;
  onClose: () => void;
  onAddCard?: (card: Card) => void;
};

export default function CardViewer({
  title,
  cards,
  initialIndex = 0,
  onClose,
  onAddCard,
}: Props) {
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(cards.length - 1, 0)),
  );
  const [flipped, setFlipped] = useState(false);

  if (cards.length === 0) return null;
  const card = cards[index];

  function go(delta: number) {
    setIndex((current) => {
      const next = current + delta;
      if (next < 0 || next >= cards.length) return current;
      setFlipped(false);
      return next;
    });
  }

  return (
    <Modal opened onClose={onClose} title={title} size="md">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Text fz={11} fw={600} tt="uppercase" lts="0.14em" c="dimmed">
            Карточка {index + 1} из {cards.length}
          </Text>
          <Text fz={11} c="dimmed">
            Нажмите на карточку
          </Text>
        </Group>

        <UnstyledButton
          className={`flip-card${flipped ? ' flip-card--flipped' : ''}`}
          onClick={() => setFlipped((current) => !current)}
          aria-label={flipped ? 'Показать слово' : 'Показать перевод'}
        >
          <div className="flip-card__inner">
            <div className="flip-card__face flip-card__face--front">
              <Text className="flip-card__word">{card.english}</Text>
              {card.example && (
                <Text className="flip-card__example">«{card.example}»</Text>
              )}
              <Text className="flip-card__hint">нажмите, чтобы перевернуть</Text>
            </div>
            <div className="flip-card__face flip-card__face--back">
              <Text className="flip-card__translation">{card.translation}</Text>
              {card.example && (
                <Text className="flip-card__example">«{card.example}»</Text>
              )}
              <Text className="flip-card__hint">перевод</Text>
            </div>
          </div>
        </UnstyledButton>

        <Group justify="center" gap="sm">
          <ActionIcon
            variant="default"
            radius="xl"
            size={42}
            aria-label="Предыдущая карточка"
            disabled={index === 0}
            onClick={() => go(-1)}
          >
            ←
          </ActionIcon>
          <Text c="dimmed" fz="sm">
            {index + 1} / {cards.length}
          </Text>
          <ActionIcon
            variant="default"
            radius="xl"
            size={42}
            aria-label="Следующая карточка"
            disabled={index === cards.length - 1}
            onClick={() => go(1)}
          >
            →
          </ActionIcon>
        </Group>

        <Group grow>
          {onAddCard && <Button onClick={() => onAddCard(card)}>Добавить в группу</Button>}
          <Button variant="default" onClick={onClose}>
            Назад
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
