import { useState } from 'react';
import { Button, Modal, Stack, Text, TextInput } from '@mantine/core';
import { plural } from '../lib/plural';
import type { Group as GroupModel } from '../types';

type Word = { english: string; translation: string; example?: string };

type Props = {
  word: Word;
  groups: GroupModel[];
  onPick: (groupId: string) => void;
  onCreateAndPick: (name: string) => void;
  onClose: () => void;
};

export default function GroupPicker({
  word,
  groups,
  onPick,
  onCreateAndPick,
  onClose,
}: Props) {
  const [name, setName] = useState('');

  return (
    <Modal opened onClose={onClose} title="Добавить в группу">
      <Stack gap="md">
        <Text c="dimmed" size="sm">
          Слово:{' '}
          <Text span fw={600} c="dark">
            {word.english}
          </Text>{' '}
          — {word.translation}
        </Text>

        {groups.length > 0 ? (
          <Stack gap="xs">
            {groups.map((group) => (
              <Button
                key={group.id}
                variant="default"
                justify="space-between"
                onClick={() => onPick(group.id)}
              >
                <Text component="span" fw={600} fz="sm">
                  {group.name}
                </Text>
                <Text component="span" c="dimmed" fz="xs">
                  {plural(group.cardIds.length, 'карточка', 'карточки', 'карточек')}
                </Text>
              </Button>
            ))}
          </Stack>
        ) : (
          <Text c="dimmed" size="sm">
            У вас ещё нет своих групп — создайте первую ниже.
          </Text>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) onCreateAndPick(name.trim());
          }}
        >
          <Stack gap="sm">
            <TextInput
              label="Новая группа"
              placeholder="Например, «Мои слова»"
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
            />
            <Button type="submit" disabled={!name.trim()}>
              Создать группу и добавить слово
            </Button>
          </Stack>
        </form>
      </Stack>
    </Modal>
  );
}
