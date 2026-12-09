import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

const config: StorybookConfig = {
  stories: ['../src/shared/ui/*.stories.tsx'],
  framework: { name: '@storybook/react-vite', options: {} },
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    return mergeConfig(config, {
      base: './',
      resolve: {
        alias: {
          '@': fileURLToPath(new URL('../src', import.meta.url)),
          '@shared': fileURLToPath(new URL('../../shared', import.meta.url)),
        },
      },
    });
  },
};
export default config;
