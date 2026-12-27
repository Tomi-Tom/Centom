import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vitest/config';

const ici = (c: string) => fileURLToPath(new URL(c, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@centom/engine/mots': ici('../engine/src/mots.ts'),
      '@centom/engine': ici('../engine/src/index.ts'),
      '@centom/server': ici('../server/src/lib.ts'),
    },
  },
  test: { globals: true },
});
