# @vivtel/i18n

A comprehensive i18n Vite plugin with i18next integration, automatic file
globbing, type generation, and Refine provider support.

## Features

- 🌍 **Zero-import translations** - Use `__('key')` or `t('key')` anywhere
  without imports
- 🔍 **Auto-globbing** - Automatically discover and load translation files from
  any directory depth
- 📝 **Type-safe** - Generate TypeScript definitions for all translation keys
- 🎯 **i18next-powered** - Full support for all i18next configuration options
- ⚛️ **React bindings** - Built-in react-i18next hooks and components support
- 🌐 **HTTP backend** - Load translations dynamically from server/CDN
- 🗣️ **Auto-detection** - Browser language detection with localStorage
  persistence
- 🎨 **Refine support** - Ready-to-use i18nProvider for Refine.dev applications
- 🚀 **Hot Module Reload** - Translation changes reflect instantly during
  development

## Installation

```bash
pnpm add @vivtel/i18n
```

## Quick Start

### 1. Add Vite Plugin

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { i18nPlugin } from '@vivtel/i18n/vite-plugin';

export default defineConfig({
  plugins: [
    react(),
    i18nPlugin({
      defaultLanguage: 'en',
      languages: ['en', 'ar', 'es'],
      typeGeneration: true,
    }),
  ],
});
```

### 2. Create Translation Files

```
src/
├── i18n/
│   ├── en.json
│   └── ar.json
└── features/
    └── auth/
        └── i18n/
            ├── en.json
            └── ar.json
```

### 3. Use Translations

```typescript
// Anywhere in your app (no imports needed)
const greeting = __('greeting');
const title = t('auth.title');
const message = trans('common.message', { name: 'John' });
```

### 4. Use with Refine

```typescript
import { Refine } from '@refinedev/core';
import { refineI18nProvider } from '@vivtel/i18n';

export default function App() {
  return (
    <Refine
      i18nProvider={refineI18nProvider}
      // ... other props
    >
      {/* Your app */}
    </Refine>
  );
}
```

## Configuration

See [Configuration Options](#configuration-options) for all available settings.

## Documentation

- [API Reference](./docs/api.md)
- [Configuration Guide](./docs/configuration.md)
- [Examples](./docs/examples.md)

## License

MIT
