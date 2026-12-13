import {
  Accordion,
  Button,
  Modal,
  NumberInput,
  Paper,
  Textarea,
  TextInput,
  createTheme,
  type MantineColorsTuple,
} from '@mantine/core';

const ink: MantineColorsTuple = [
  '#f7f3ec',
  '#eee8dd',
  '#dbd3c5',
  '#bfb6a6',
  '#938a7a',
  '#726a5d',
  '#544d42',
  '#3a342b',
  '#241f19',
  '#17130f',
];

const lavender: MantineColorsTuple = [
  '#f5efff',
  '#eadffb',
  '#dac9f7',
  '#cbb6f0',
  '#bca6ea',
  '#ac93e3',
  '#9b80da',
  '#8a6fd1',
  '#7a5fc7',
  '#6a4fba',
];

const baseFont =
  "'Inter Tight Variable', 'Inter Tight', system-ui, -apple-system, 'Segoe UI', sans-serif";

export const theme = createTheme({
  fontFamily: baseFont,
  headings: {
    fontFamily: baseFont,
    fontWeight: '800',
    sizes: {
      h1: { fontSize: '2.4rem', lineHeight: '1.02' },
      h2: { fontSize: '1.6rem', lineHeight: '1.12' },
      h3: { fontSize: '1.15rem', lineHeight: '1.2' },
      h4: { fontSize: '1rem', lineHeight: '1.25' },
      h5: { fontSize: '0.9rem', lineHeight: '1.3' },
      h6: { fontSize: '0.85rem', lineHeight: '1.3' },
    },
  },
  fontSizes: {
    xs: '11px',
    sm: '13px',
    md: '15px',
    lg: '17px',
    xl: '20px',
  },
  spacing: {
    xs: '6px',
    sm: '10px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  radius: {
    xs: '10px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '999px',
  },
  defaultRadius: 'lg',
  primaryColor: 'ink',
  primaryShade: 9,
  colors: {
    ink,
    lavender,
  },
  components: {
    Button: Button.extend({
      defaultProps: { radius: 'xl', size: 'md', fw: 600 },
    }),
    Paper: Paper.extend({
      defaultProps: { radius: 'lg' },
    }),
    Modal: Modal.extend({
      defaultProps: {
        centered: true,
        radius: 'lg',
        padding: 'lg',
        transitionProps: { duration: 0 },
      },
    }),
    TextInput: TextInput.extend({
      defaultProps: { radius: 'md', size: 'md' },
    }),
    Textarea: Textarea.extend({
      defaultProps: { radius: 'md', size: 'md' },
    }),
    NumberInput: NumberInput.extend({
      defaultProps: { radius: 'md', size: 'md' },
    }),
    Accordion: Accordion.extend({
      defaultProps: { variant: 'separated', radius: 'lg' },
    }),
  },
});
