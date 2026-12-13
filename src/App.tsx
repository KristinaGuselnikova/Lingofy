import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Container, MantineProvider } from '@mantine/core';
import { Notifications, notifications } from '@mantine/notifications';

import GroupPicker from './components/GroupPicker';
import PageDecor from './components/PageDecor';
import TopBar from './components/TopBar';
import AuthView from './views/AuthView';
import CatalogView from './views/CatalogView';
import ErrorsView from './views/ErrorsView';
import HomeView from './views/HomeView';
import LibraryView, { type CardInput } from './views/LibraryView';
import ResultView from './views/ResultView';
import TestRunView from './views/TestRunView';
import TestSetupView from './views/TestSetupView';

import { getSession, logoutUser } from './lib/auth';
import { catalogCards, catalogGroups, getWordOfDay } from './lib/catalog';
import { buildQuestions, buildUnits, isAnswerCorrect } from './lib/questions';
import { createId, findCard, resolveCards } from './lib/store';
import { normalize } from './lib/text';
import { loadUserStore, saveUserStore } from './lib/userStore';
import { theme } from './theme';
import type { AnswerRecord, Card, Group, Question, Store, TestConfig, TestResult } from './types';

type View = 'home' | 'library' | 'catalog' | 'test' | 'result' | 'errors';

type RunningTest = {
  questions: Question[];
  index: number;
  selected: string | null;
  answers: AnswerRecord[];
  config: TestConfig;
};

type WorkspaceProps = {
  username: string;
  onLogout: () => void;
};

function Workspace({ username, onLogout }: WorkspaceProps) {
  const [store, setStore] = useState<Store>(() => loadUserStore(username));
  const [view, setView] = useState<View>('home');
  const [test, setTest] = useState<RunningTest | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [picker, setPicker] = useState<CardInput | null>(null);
  const [storageBroken, setStorageBroken] = useState(false);
  const [now, setNow] = useState(() => new Date());

  function showToast(message: string) {
    notifications.show({
      message,
      color: 'ink',
      autoClose: 3500,
      withBorder: false,
    });
  }

  useEffect(() => {
    if (!saveUserStore(username, store)) setStorageBroken(true);
  }, [store, username]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const cardMap = useMemo(
    () => new Map([...store.cards, ...catalogCards].map((card) => [card.id, card] as const)),
    [store.cards],
  );
  const allCards = useMemo(() => [...store.cards, ...catalogCards], [store.cards]);
  const groups = useMemo(() => [...store.groups, ...catalogGroups], [store.groups]);
  const errorCards = useMemo(() => resolveCards(store.errors, cardMap), [store.errors, cardMap]);
  const wordOfDay = useMemo(() => getWordOfDay(now), [now]);

  const libraryCardCount = useMemo(() => {
    const ids = new Set<string>();
    for (const group of store.groups) for (const id of group.cardIds) ids.add(id);
    return ids.size;
  }, [store.groups]);

  const wordOfDayAdded = useMemo(() => {
    const inGroup = store.groups.some((group) => group.cardIds.includes(wordOfDay.id));
    return inGroup || Boolean(findCard(store.cards, wordOfDay.english, wordOfDay.translation));
  }, [store.groups, store.cards, wordOfDay]);

  function cardsForGroups(groupIds: string[]): Card[] {
    const cards: Card[] = [];
    for (const groupId of groupIds) {
      const group = groups.find((candidate) => candidate.id === groupId);
      if (!group) continue;
      for (const cardId of group.cardIds) {
        const card = cardMap.get(cardId);
        if (card) cards.push(card);
      }
    }
    return cards;
  }

  function createGroup(name: string) {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Введите название группы');
      return;
    }
    if (store.groups.some((group) => normalize(group.name) === normalize(trimmed))) {
      showToast('Группа с таким названием уже есть');
      return;
    }
    const group: Group = { id: createId(), name: trimmed, kind: 'user', cardIds: [] };
    setStore({ ...store, groups: [...store.groups, group] });
    showToast('Группа создана');
    return group.id;
  }

  function renameGroup(groupId: string, name: string) {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Введите название группы');
      return;
    }
    if (store.groups.some((group) => group.id !== groupId && normalize(group.name) === normalize(trimmed))) {
      showToast('Группа с таким названием уже есть');
      return;
    }
    setStore({
      ...store,
      groups: store.groups.map((group) =>
        group.id === groupId ? { ...group, name: trimmed } : group,
      ),
    });
    showToast('Группа переименована');
  }

  function deleteGroup(groupId: string) {
    const group = store.groups.find((candidate) => candidate.id === groupId);
    if (!group) return;
    if (
      !window.confirm(
        `Удалить группу «${group.name}»? Карточки, которые не входят в другие группы, будут удалены.`,
      )
    ) {
      return;
    }
    const remainingGroups = store.groups.filter((candidate) => candidate.id !== groupId);
    const keptIds = new Set(remainingGroups.flatMap((candidate) => candidate.cardIds));
    const removedCardIds = new Set(
      store.cards.filter((card) => !keptIds.has(card.id)).map((card) => card.id),
    );
    setStore({
      ...store,
      groups: remainingGroups,
      cards: store.cards.filter((card) => keptIds.has(card.id)),
      errors: store.errors.filter((id) => !removedCardIds.has(id)),
    });
    showToast('Группа удалена');
  }

  function addCardToGroup(groupId: string, data: CardInput): boolean {
    const group = store.groups.find((candidate) => candidate.id === groupId);
    if (!group) {
      showToast('Группа не найдена');
      return false;
    }
    const english = data.english.trim();
    const translation = data.translation.trim();
    const example = data.example?.trim() || undefined;
    if (!english || !translation) {
      showToast('Заполните слово и перевод');
      return false;
    }

    const existing = findCard(allCards, english, translation);
    if (existing) {
      if (group.cardIds.includes(existing.id)) {
        showToast('Такая карточка уже есть в этой группе');
        return false;
      }
      setStore({
        ...store,
        groups: store.groups.map((candidate) =>
          candidate.id === groupId
            ? { ...candidate, cardIds: [...candidate.cardIds, existing.id] }
            : candidate,
        ),
      });
      showToast('Карточка добавлена в группу');
      return true;
    }

    const card: Card = {
      id: createId(),
      english,
      translation,
      example,
      createdAt: new Date().toISOString(),
      origin: 'user',
    };
    setStore({
      ...store,
      cards: [...store.cards, card],
      groups: store.groups.map((candidate) =>
        candidate.id === groupId
          ? { ...candidate, cardIds: [...candidate.cardIds, card.id] }
          : candidate,
      ),
    });
    showToast('Карточка добавлена в группу');
    return true;
  }

  function createGroupWithWord(name: string, word: CardInput) {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Введите название группы');
      return;
    }
    if (store.groups.some((group) => normalize(group.name) === normalize(trimmed))) {
      showToast('Группа с таким названием уже есть');
      return;
    }
    const english = word.english.trim();
    const translation = word.translation.trim();
    if (!english || !translation) {
      showToast('Слово или перевод пустые');
      return;
    }

    const existing = findCard(allCards, english, translation);
    let cards = store.cards;
    let cardId: string;
    if (existing) {
      cardId = existing.id;
    } else {
      const card: Card = {
        id: createId(),
        english,
        translation,
        example: word.example?.trim() || undefined,
        createdAt: new Date().toISOString(),
        origin: 'user',
      };
      cards = [...store.cards, card];
      cardId = card.id;
    }

    const group: Group = {
      id: createId(),
      name: trimmed,
      kind: 'user',
      cardIds: [cardId],
    };
    setStore({ ...store, cards, groups: [...store.groups, group] });
    setPicker(null);
    showToast('Группа создана, слово добавлено');
  }

  function updateCard(cardId: string, data: CardInput) {
    const card = store.cards.find((candidate) => candidate.id === cardId);
    if (!card) {
      showToast('Карточки из каталога нельзя редактировать');
      return;
    }
    const english = data.english.trim();
    const translation = data.translation.trim();
    if (!english || !translation) {
      showToast('Заполните слово и перевод');
      return;
    }
    const conflict = allCards.find(
      (candidate) =>
        candidate.id !== cardId &&
        normalize(candidate.english) === normalize(english) &&
        normalize(candidate.translation) === normalize(translation),
    );
    const groupsWithCard = store.groups.filter((group) => group.cardIds.includes(cardId));
    if (
      conflict &&
      groupsWithCard.some((group) => group.cardIds.includes(conflict.id))
    ) {
      showToast('В этой группе уже есть карточка с таким словом и переводом');
      return;
    }
    setStore({
      ...store,
      cards: store.cards.map((candidate) =>
        candidate.id === cardId
          ? {
              ...candidate,
              english,
              translation,
              example: data.example?.trim() || undefined,
            }
          : candidate,
      ),
    });
    showToast('Карточка обновлена');
  }

  function removeCardFromGroup(groupId: string, cardId: string) {
    const card = cardMap.get(cardId);
    if (!card) return;
    const inOtherGroups = store.groups.some(
      (group) => group.id !== groupId && group.cardIds.includes(cardId),
    );
    const question = inOtherGroups
      ? 'Удалить карточку из этой группы? В других группах она останется.'
      : 'Удалить карточку? Она не входит в другие группы и будет удалена из библиотеки.';
    if (!window.confirm(question)) return;

    const groupsAfter = store.groups.map((group) =>
      group.id === groupId
        ? { ...group, cardIds: group.cardIds.filter((id) => id !== cardId) }
        : group,
    );
    const stillUsed = groupsAfter.some((group) => group.cardIds.includes(cardId));
    const isUserCard = store.cards.some((candidate) => candidate.id === cardId);

    setStore({
      ...store,
      groups: groupsAfter,
      cards:
        !stillUsed && isUserCard
          ? store.cards.filter((candidate) => candidate.id !== cardId)
          : store.cards,
      errors:
        !stillUsed && isUserCard
          ? store.errors.filter((id) => id !== cardId)
          : store.errors,
    });
    showToast('Карточка удалена из группы');
  }

  function startNormalTest(config: { groupIds: string[]; length: number }) {
    const pool = cardsForGroups(config.groupIds);
    const units = buildUnits(pool);
    if (units.length === 0) {
      showToast('В выбранных группах нет карточек');
      return;
    }
    const count = Math.min(Math.max(config.length, 1), units.length);
    const questions = buildQuestions(pool, count, allCards);
    setTest({
      questions,
      index: 0,
      selected: null,
      answers: [],
      config: { scope: 'normal', groupIds: config.groupIds, length: count },
    });
    setView('test');
  }

  function startErrorsTest() {
    if (errorCards.length === 0) {
      showToast('Список ошибок пуст');
      setView('errors');
      return;
    }
    const count = buildUnits(errorCards).length;
    const questions = buildQuestions(errorCards, count, allCards);
    setTest({
      questions,
      index: 0,
      selected: null,
      answers: [],
      config: { scope: 'errors' },
    });
    setView('test');
  }

  function finishTest(answers: AnswerRecord[], config: TestConfig) {
    const total = answers.length;
    const correct = answers.filter((answer) => answer.correct).length;
    const skipped = answers.filter((answer) => answer.chosen === null).length;
    const wrongAnswers = answers.filter((answer) => !answer.correct);
    const removedKeys = new Set(
      answers.filter((answer) => answer.correct).map((answer) => answer.key),
    );
    const addedIds = wrongAnswers.flatMap((answer) => answer.question.cardIds);

    const nextErrors = store.errors.filter((id) => {
      const card = cardMap.get(id);
      if (!card) return false;
      return config.scope !== 'errors' || !removedKeys.has(normalize(card.english));
    });
    for (const id of addedIds) {
      if (!nextErrors.includes(id)) nextErrors.push(id);
    }

    setStore({ ...store, errors: nextErrors });
    setResult({
      scope: config.scope,
      total,
      correct,
      skipped,
      wrong: wrongAnswers.map((answer) => ({
        english: answer.question.english,
        translations: answer.question.accepted,
      })),
      config,
    });
    setTest(null);
    setView('result');
  }

  function selectOption(option: string) {
    setTest((current) => (current ? { ...current, selected: option } : current));
  }

  function answerCurrent(skip = false) {
    if (!test) return;
    const question = test.questions[test.index];
    const chosen = skip ? null : test.selected;
    const correct = !skip && isAnswerCorrect(question, chosen);
    const answers: AnswerRecord[] = [
      ...test.answers,
      { key: question.key, question, chosen, correct },
    ];
    if (test.index + 1 < test.questions.length) {
      setTest({ ...test, index: test.index + 1, selected: null, answers });
      return;
    }
    finishTest(answers, test.config);
  }

  function exitTest() {
    if (!window.confirm('Выйти из теста? Результат и ошибки не сохранятся.')) return;
    setTest(null);
    setView('home');
  }

  function restartTest() {
    if (!result) return;
    if (result.config.scope === 'normal') {
      startNormalTest({ groupIds: result.config.groupIds, length: result.config.length });
    } else {
      startErrorsTest();
    }
  }

  function renderScreen() {
    switch (view) {
      case 'home':
        return (
          <HomeView
            wordOfDay={wordOfDay}
            wordAdded={wordOfDayAdded}
            cardCount={libraryCardCount}
            groupCount={store.groups.length}
            errorCount={errorCards.length}
            onOpenLibrary={() => setView('library')}
            onOpenCatalog={() => setView('catalog')}
            onStartTest={() => {
              setTest(null);
              setView('test');
            }}
            onOpenErrors={() => setView('errors')}
            onAddWordOfDay={() =>
              setPicker({
                english: wordOfDay.english,
                translation: wordOfDay.translation,
                example: wordOfDay.example,
              })
            }
          />
        );

      case 'library':
        return (
          <LibraryView
            groups={store.groups}
            cardsById={cardMap}
            onCreateGroup={createGroup}
            onRenameGroup={renameGroup}
            onDeleteGroup={deleteGroup}
            onAddCard={addCardToGroup}
            onUpdateCard={updateCard}
            onRemoveCard={removeCardFromGroup}
            onAddCardToOtherGroup={(card) =>
              setPicker({
                english: card.english,
                translation: card.translation,
                example: card.example,
              })
            }
            onBack={() => setView('home')}
          />
        );

      case 'catalog':
        return (
          <CatalogView
            groups={catalogGroups}
            cardsById={cardMap}
            onAddCard={(card) =>
              setPicker({
                english: card.english,
                translation: card.translation,
                example: card.example,
              })
            }
            onBack={() => setView('home')}
          />
        );

      case 'test':
        return test ? (
          <TestRunView
            question={test.questions[test.index]}
            index={test.index}
            total={test.questions.length}
            selected={test.selected}
            onSelect={selectOption}
            onAnswer={() => answerCurrent(false)}
            onSkip={() => answerCurrent(true)}
            onExit={exitTest}
          />
        ) : (
          <TestSetupView
            ownGroups={store.groups}
            readyGroups={catalogGroups}
            cardsById={cardMap}
            onStart={startNormalTest}
            onBack={() => setView('home')}
            onGoLibrary={() => setView('library')}
          />
        );

      case 'result':
        return result ? (
          <ResultView
            result={result}
            hasErrors={store.errors.length > 0}
            onRestart={restartTest}
            onErrors={startErrorsTest}
            onHome={() => setView('home')}
          />
        ) : null;

      case 'errors':
        return (
          <ErrorsView
            cards={errorCards}
            onStart={startErrorsTest}
            onBack={() => setView('home')}
            onGoLibrary={() => setView('library')}
          />
        );

      default:
        return null;
    }
  }

  return (
    <Container
      size={940}
      px={{ base: 15, sm: 22 }}
      py={{ base: 22, sm: 30 }}
      pb={90}
      className="app-shell"
    >
      <TopBar
        onProfile={() => {
          if (window.confirm(`Вы вошли как ${username}. Выйти из аккаунта?`)) onLogout();
        }}
        onSettings={() => showToast('Настройки появятся в следующей версии')}
      />

      {storageBroken && (
        <Alert
          color="red"
          variant="light"
          title="Данные не сохраняются"
          mb="md"
          role="alert"
        >
          Не удалось сохранить данные в браузере. Проверьте, что хранилище доступно
          (например, в приватном режиме оно может быть отключено).
        </Alert>
      )}

      <Box className="screen" key={view}>
        {renderScreen()}
      </Box>

      {picker && (
        <GroupPicker
          word={picker}
          groups={store.groups}
          onPick={(groupId) => {
            if (addCardToGroup(groupId, picker)) setPicker(null);
          }}
          onCreateAndPick={(name) => createGroupWithWord(name, picker)}
          onClose={() => setPicker(null)}
        />
      )}
    </Container>
  );
}

export default function App() {
  const [username, setUsername] = useState<string | null>(() => getSession());

  function handleLogout() {
    logoutUser();
    setUsername(null);
  }

  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="bottom-center" />
      <PageDecor />
      {username ? (
        <Workspace key={username} username={username} onLogout={handleLogout} />
      ) : (
        <AuthView onAuth={setUsername} />
      )}
    </MantineProvider>
  );
}
