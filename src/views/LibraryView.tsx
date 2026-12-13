import { useState, type FormEvent } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Collapse,
  Group,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
  UnstyledButton,
} from '@mantine/core';
import CardViewer from '../components/CardViewer';
import PageHeader from '../components/PageHeader';
import { plural } from '../lib/plural';
import type { Card, Group as GroupModel } from '../types';

export type CardInput = { english: string; translation: string; example?: string };

type Props = {
  groups: GroupModel[];
  cardsById: Map<string, Card>;
  onCreateGroup: (name: string) => string | void;
  onRenameGroup: (groupId: string, name: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onAddCard: (groupId: string, data: CardInput) => boolean;
  onUpdateCard: (cardId: string, data: CardInput) => void;
  onRemoveCard: (groupId: string, cardId: string) => void;
  onAddCardToOtherGroup: (card: Card) => void;
  onBack: () => void;
};

export default function LibraryView({
  groups,
  cardsById,
  onCreateGroup,
  onRenameGroup,
  onDeleteGroup,
  onAddCard,
  onUpdateCard,
  onRemoveCard,
  onAddCardToOtherGroup,
  onBack,
}: Props) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [groupDialog, setGroupDialog] = useState<
    { type: 'create' } | { type: 'rename'; group: GroupModel } | null
  >(null);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [viewerGroup, setViewerGroup] = useState<GroupModel | null>(null);

  function cardsFor(group: GroupModel): Card[] {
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

  function handleCreateGroup(name: string) {
    const groupId = onCreateGroup(name);
    if (typeof groupId === 'string') {
      setExpanded((current) => [...current, groupId]);
    }
  }

  return (
    <Stack gap="lg">
      <PageHeader
        title="Моя библиотека"
        subtitle="Группы карточек: слова, перевод и пример."
        onBack={onBack}
      />

      {groups.length === 0 ? (
        <Paper withBorder p="xl">
          <Stack align="center" gap="sm">
            <Title order={2} fz={22} ta="center">
              Пока нет ни одной группы
            </Title>
            <Text c="dimmed" size="sm" ta="center" maw={460}>
              Создайте группу — например, «Мои слова» — и добавляйте в неё карточки.
            </Text>
            <Button onClick={() => setGroupDialog({ type: 'create' })}>
              Создать группу
            </Button>
          </Stack>
        </Paper>
      ) : (
        <>
          <Group justify="space-between" align="center">
            <Text fw={700} fz={18}>
              Группы
            </Text>
            <Button
              variant="default"
              size="sm"
              className="chip-add"
              onClick={() => setGroupDialog({ type: 'create' })}
            >
              + Группа
            </Button>
          </Group>

          <Stack gap="md">
            {groups.map((group) => {
              const cards = cardsFor(group);
              const isOpen = expanded.includes(group.id);

              return (
                <Paper key={group.id} withBorder p="md">
                  <Group justify="space-between" align="center" gap="sm" wrap="nowrap">
                    <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
                      <UnstyledButton
                        className="group-name"
                        onClick={() => {
                          if (cards.length > 0) setViewerGroup(group);
                        }}
                      >
                        <Group gap={4} wrap="nowrap">
                          <Text fw={700} fz={17}>
                            {group.name}
                          </Text>
                          <Text c="dimmed" fz="xs" aria-hidden="true">
                            ↗
                          </Text>
                        </Group>
                      </UnstyledButton>

                      <Badge variant="default" radius="xl" fw={600}>
                        {plural(cards.length, 'слово', 'слова', 'слов')}
                      </Badge>
                    </Group>

                    <Group gap={2} wrap="nowrap">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        aria-label={`Переименовать группу ${group.name}`}
                        onClick={() => setGroupDialog({ type: 'rename', group })}
                      >
                        ✎
                      </ActionIcon>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        aria-label={`Удалить группу ${group.name}`}
                        onClick={() => onDeleteGroup(group.id)}
                      >
                        ✕
                      </ActionIcon>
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
                  </Group>

                  <Collapse expanded={isOpen} keepMounted={false}>
                    <Stack gap="md" pt="md">
                      <AddCardForm groupId={group.id} onAdd={onAddCard} />

                      {cards.length === 0 ? (
                        <Text c="dimmed" size="sm">
                          В группе пока нет карточек. Добавьте первую или возьмите слова
                          из готовых групп.
                        </Text>
                      ) : (
                        <Stack gap="xs">
                          {cards.map((card) => (
                            <Paper key={card.id} withBorder p="sm" radius="md">
                              <Group
                                justify="space-between"
                                align="flex-start"
                                gap="md"
                                wrap="nowrap"
                              >
                                <Stack gap={2} style={{ minWidth: 0 }}>
                                  <Group gap="xs" wrap="wrap">
                                    <Text fw={700}>{card.english}</Text>
                                    {card.origin === 'catalog' && (
                                      <Badge
                                        variant="default"
                                        size="sm"
                                        fz={10}
                                        fw={600}
                                        tt="uppercase"
                                      >
                                        из каталога
                                      </Badge>
                                    )}
                                  </Group>
                                  <Text c="dimmed">{card.translation}</Text>
                                  {card.example && (
                                    <Text fz={13} fs="italic" c="dimmed">
                                      {card.example}
                                    </Text>
                                  )}
                                </Stack>

                                <Group gap={4} wrap="nowrap">
                                  {card.origin === 'user' && (
                                    <ActionIcon
                                      variant="subtle"
                                      color="gray"
                                      aria-label={`Редактировать ${card.english}`}
                                      onClick={() => setEditingCard(card)}
                                    >
                                      ✎
                                    </ActionIcon>
                                  )}
                                  <ActionIcon
                                    variant="subtle"
                                    color="red"
                                    aria-label={`Удалить ${card.english} из группы`}
                                    onClick={() => onRemoveCard(group.id, card.id)}
                                  >
                                    ✕
                                  </ActionIcon>
                                </Group>
                              </Group>
                            </Paper>
                          ))}
                        </Stack>
                      )}
                    </Stack>
                  </Collapse>
                </Paper>
              );
            })}
          </Stack>
        </>
      )}

      {groupDialog && (
        <GroupNameDialog
          title={
            groupDialog.type === 'create' ? 'Новая группа' : 'Переименовать группу'
          }
          initial={groupDialog.type === 'rename' ? groupDialog.group.name : ''}
          submitLabel={groupDialog.type === 'create' ? 'Создать' : 'Сохранить'}
          onSubmit={(name) => {
            if (groupDialog.type === 'create') handleCreateGroup(name);
            else onRenameGroup(groupDialog.group.id, name);
          }}
          onClose={() => setGroupDialog(null)}
        />
      )}

      {editingCard && (
        <CardEditDialog
          card={editingCard}
          onSave={(data) => {
            onUpdateCard(editingCard.id, data);
            setEditingCard(null);
          }}
          onClose={() => setEditingCard(null)}
        />
      )}

      {viewerGroup && (
        <CardViewer
          title={viewerGroup.name}
          cards={cardsFor(viewerGroup)}
          onClose={() => setViewerGroup(null)}
          onAddCard={(card) => {
            setViewerGroup(null);
            onAddCardToOtherGroup(card);
          }}
        />
      )}
    </Stack>
  );
}

type AddCardFormProps = {
  groupId: string;
  onAdd: (groupId: string, data: CardInput) => boolean;
};

function AddCardForm({ groupId, onAdd }: AddCardFormProps) {
  const [english, setEnglish] = useState('');
  const [translation, setTranslation] = useState('');
  const [example, setExample] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const added = onAdd(groupId, { english, translation, example });
    if (added) {
      setEnglish('');
      setTranslation('');
      setExample('');
    }
  }

  return (
    <Paper withBorder p="md" radius="md">
      <Title order={3} fz={15} mb="sm">
        Новая карточка
      </Title>
      <form onSubmit={submit}>
        <Stack gap="sm">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <TextInput
              label="Слово на английском"
              placeholder="apple"
              value={english}
              onChange={(event) => setEnglish(event.currentTarget.value)}
              autoComplete="off"
            />
            <TextInput
              label="Перевод"
              placeholder="яблоко"
              value={translation}
              onChange={(event) => setTranslation(event.currentTarget.value)}
              autoComplete="off"
            />
          </SimpleGrid>
          <TextInput
            label="Пример (необязательно)"
            placeholder="I eat an apple every morning."
            value={example}
            onChange={(event) => setExample(event.currentTarget.value)}
          />
          <Button
            type="submit"
            disabled={!english.trim() || !translation.trim()}
            style={{ alignSelf: 'flex-start' }}
          >
            Добавить карточку
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}

type GroupNameDialogProps = {
  title: string;
  initial?: string;
  submitLabel: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
};

function GroupNameDialog({
  title,
  initial,
  submitLabel,
  onSubmit,
  onClose,
}: GroupNameDialogProps) {
  const [name, setName] = useState(initial ?? '');

  return (
    <Modal opened onClose={onClose} title={title}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(name);
          onClose();
        }}
      >
        <Stack gap="md">
          <TextInput
            data-autofocus
            label="Название группы"
            placeholder="Например, «Мои слова»"
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              {submitLabel}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}

type CardEditDialogProps = {
  card: Card;
  onSave: (data: CardInput) => void;
  onClose: () => void;
};

function CardEditDialog({ card, onSave, onClose }: CardEditDialogProps) {
  const [english, setEnglish] = useState(card.english);
  const [translation, setTranslation] = useState(card.translation);
  const [example, setExample] = useState(card.example ?? '');

  return (
    <Modal opened onClose={onClose} title="Редактировать карточку">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave({ english, translation, example });
        }}
      >
        <Stack gap="md">
          <TextInput
            data-autofocus
            label="Слово на английском"
            value={english}
            onChange={(event) => setEnglish(event.currentTarget.value)}
          />
          <TextInput
            label="Перевод"
            value={translation}
            onChange={(event) => setTranslation(event.currentTarget.value)}
          />
          <Textarea
            label="Пример (необязательно)"
            autosize
            minRows={2}
            value={example}
            onChange={(event) => setExample(event.currentTarget.value)}
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit">Сохранить</Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
