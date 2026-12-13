import { Box, Group, Stack, Text } from '@mantine/core';

export default function Logo() {
  return (
    <Stack align="center" gap={5} className="logo">
      <Group gap={10} align="center" wrap="nowrap" className="logo__row">
        <LogoMark />
        <Box className="logo__word" role="img" aria-label="LingoFy">
          LingoFy
        </Box>
        <Text component="span" className="logo__spark" aria-hidden="true">
          ✦
        </Text>
      </Group>
      <Text className="logo__slogan">Английский без скуки</Text>
    </Stack>
  );
}

function LogoMark() {
  return (
    <svg className="logo__mark" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 5c15.5 0 27 10.4 27 24 0 8.3-4.5 15.6-11.4 19.7L49 59l-9.5-5.6c-2.3.5-4.9.8-7.5.8C16.5 54.2 5 43.8 5 29S16.5 5 32 5Z"
        fill="var(--lf-lavender)"
        stroke="var(--lf-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <ellipse cx="24" cy="27" rx="4.2" ry="6" fill="var(--lf-ink)" />
      <ellipse cx="42" cy="27" rx="4.2" ry="6" fill="var(--lf-ink)" />
      <circle cx="25.6" cy="24.4" r="1.4" fill="var(--lf-paper)" />
      <circle cx="43.6" cy="24.4" r="1.4" fill="var(--lf-paper)" />
      <path
        d="M25 37c4 4.2 10.5 4.2 14.5 0"
        fill="none"
        stroke="var(--lf-ink)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="m53 8 2.1 4.7 5 .6-3.7 3.3 1 4.9-4.4-2.5-4.4 2.5 1-4.9-3.7-3.3 5-.6L53 8Z"
        fill="var(--lf-butter)"
        stroke="var(--lf-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
