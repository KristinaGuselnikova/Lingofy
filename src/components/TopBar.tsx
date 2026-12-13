import { ActionIcon, Box, Group } from '@mantine/core';
import Logo from './Logo';

type Props = {
  onProfile: () => void;
  onSettings: () => void;
};

export default function TopBar({ onProfile, onSettings }: Props) {
  return (
    <Box className="app-header">
      <Group className="app-header__actions" gap={6} wrap="nowrap">
        <ActionIcon
          variant="default"
          radius="xl"
          size={42}
          aria-label="Войти или зарегистрироваться"
          onClick={onProfile}
        >
          <UserIcon />
        </ActionIcon>
        <ActionIcon
          variant="default"
          radius="xl"
          size={42}
          aria-label="Настройки"
          onClick={onSettings}
        >
          <GearIcon />
        </ActionIcon>
      </Group>

      <Logo />
    </Box>
  );
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  width: 20,
  height: 20,
} as const;

function UserIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c.8-3.6 3.5-5.4 7-5.4s6.2 1.8 7 5.4" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5" />
    </svg>
  );
}
