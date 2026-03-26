import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    core: 'src/core/index.ts',
    scenes: 'src/scenes/index.ts',
    mappers: 'src/mappers/index.ts',
    components: 'src/components/index.ts',
    utils: 'src/utils/index.ts',
    hooks: 'src/hooks/index.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    'react',
    'react-dom',
    '@vivtel/ui',
    'sonner',
    '@refinedev/core',
  ],
  noExternal: [],
  treeshake: true,
});
