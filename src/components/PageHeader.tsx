import { ActionIcon, Box, Group, Text, Title } from '@mantine/core';

type Props = {
  title: string;
  subtitle?: string;
  onBack: () => void;
};

export default function PageHeader({ title, subtitle, onBack }: Props) {
  return (
    <Group align="flex-start" gap="md" wrap="nowrap">
      <ActionIcon
        variant="default"
        radius="xl"
        size={46}
        aria-label="На главную"
        onClick={onBack}
      >
        <Text component="span" fz={18} lh={1}>
          ←
        </Text>
      </ActionIcon>

      <Box style={{ minWidth: 0 }}>
        <Title order={1} fz={{ base: 28, sm: 38 }} lh={1.02} fw={800}>
          {title}
          <Text component="span" className="screen-head__spark" aria-hidden="true">
            {' '}
            ✦
          </Text>
        </Title>
        {subtitle && (
          <Text c="dimmed" size="sm" mt={8} maw={620}>
            {subtitle}
          </Text>
        )}
      </Box>
    </Group>
  );
}
