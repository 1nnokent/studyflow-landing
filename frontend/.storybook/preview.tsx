import type { Preview } from '@storybook/react-vite';
import '../src/styles/global.css';

const preview: Preview = {
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ width: 380, maxWidth: '100%', padding: 20 }}>
        <Story />
      </div>
    ),
  ],
};
export default preview;
