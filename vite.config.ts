import { defineConfig } from 'vitest/config';

export default defineConfig({
  // 公開先のサブフォルダでも動くように相対パスで出力する
  base: './',
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
