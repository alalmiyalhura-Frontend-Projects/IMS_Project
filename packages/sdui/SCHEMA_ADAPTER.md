# SDUI Schema Adapter System

## Overview

The Schema Adapter system provides a centralized way to handle backend schema changes without modifying component code. It acts as a transformation layer between the backend API and frontend components.

## Architecture

```
Backend API Response
        ↓
[Backend Schema Types] ← What the API actually sends
        ↓
[Schema Transformer] ← Converts backend → frontend
        ↓
[Frontend Schema Types] ← What components expect
        ↓
Components (ListScene, FormScene, etc.)
```

## Key Files

### 1. Backend Schema Types (`src/types/backend-schema.types.ts`)
Defines the exact structure of what the backend API sends.

**When to update:** When the backend changes its response structure.

```typescript
export interface BackendUISchema {
  resource: string;
  label: string;
  endpoint: string;
  scene: string;
  table?: BackendTableSchema;
  // ... other properties
}
```

### 2. Frontend Schema Types (`src/types/frontend-schema.types.ts`)
Defines what the frontend components expect.

**When to update:** Rarely. Only when you want to change component interfaces.

```typescript
export interface FrontendUISchema {
  resource: string;
  label: string;
  endpoint: string;
  scene: string;
  table?: FrontendTableSchema;
  // ... other properties
}
```

### 3. Schema Transformer (`src/adapters/schema-transformer.ts`)
Transforms backend schema to frontend schema.

**When to update:** When backend changes require different transformation logic.

```typescript
export function transformSchema(
  backendSchema: BackendUISchema
): FrontendUISchema {
  // Transformation logic
}
```

## Usage

### In Components

Components should ONLY use `FrontendUISchema` types:

```typescript
import type { FrontendUISchema } from '@repo/sdui/types';
import { safeTransformSchema } from '@repo/sdui/adapters';

function MyComponent() {
  // Fetch from API
  const rawSchema = await fetchSchema();
  
  // Transform to frontend schema
  const schema = safeTransformSchema(rawSchema);
  
  if (!schema) {
    return <ErrorMessage />;
  }
  
  // Use transformed schema
  return <ListScene schema={schema} />;
}
```

### In Hooks

The `useSchema` hook should handle transformation automatically:

```typescript
import { safeTransformSchema } from '@repo/sdui/adapters';

export function useSchema(resource: string, scene: string) {
  const { data, isLoading, error } = useCustom({
    url: `/api/ui/schema/${resource}/${scene}`,
    method: 'get',
  });
  
  // Transform backend response to frontend schema
  const schema = useMemo(() => {
    if (!data) return null;
    return safeTransformSchema(data);
  }, [data]);
  
  return { schema, isLoading, error };
}
```

## Handling Backend Changes

### Example: Backend adds a new field property

**Before:**
```json
{
  "key": "email",
  "type": "email",
  "label": "Email"
}
```

**After:**
```json
{
  "key": "email",
  "type": "email",
  "label": "Email",
  "maxLength": 255
}
```

**Steps to handle:**

1. Update `BackendFieldSchema` in `backend-schema.types.ts`:
```typescript
export interface BackendFieldSchema {
  key: string;
  type: string;
  label: string;
  maxLength?: number; // ← Add new property
  // ... other properties
}
```

2. Update `FrontendFieldSchema` if components need it:
```typescript
export interface FrontendFieldSchema {
  id: string;
  name: string;
  type: string;
  label: string;
  maxLength?: number; // ← Add if components need it
  // ... other properties
}
```

3. Update transformer in `schema-transformer.ts`:
```typescript
function transformField(backendField: BackendFieldSchema): FrontendFieldSchema {
  return {
    id: backendField.key,
    name: backendField.name || backendField.key,
    type: backendField.type,
    label: backendField.label,
    maxLength: backendField.maxLength, // ← Add transformation
    // ... other properties
  };
}
```

**That's it!** No component changes needed.

### Example: Backend renames a property

**Before:**
```json
{
  "key": "email",
  "helpText": "Enter your email"
}
```

**After:**
```json
{
  "key": "email",
  "help_message": "Enter your email"
}
```

**Steps to handle:**

1. Update `BackendFieldSchema`:
```typescript
export interface BackendFieldSchema {
  key: string;
  help_message?: string; // ← Renamed from helpText
  // ... other properties
}
```

2. Keep `FrontendFieldSchema` unchanged (components still use `helpText`)

3. Update transformer to map the renamed property:
```typescript
function transformField(backendField: BackendFieldSchema): FrontendFieldSchema {
  return {
    id: backendField.key,
    name: backendField.name || backendField.key,
    helpText: backendField.help_message, // ← Map renamed property
    // ... other properties
  };
}
```

**Components continue working without changes!**

## Benefits

1. **Single Point of Change** - Backend changes only require updates in one place
2. **Type Safety** - TypeScript ensures transformations are correct
3. **Component Stability** - Components don't break when backend changes
4. **Easy Testing** - Test transformations independently
5. **Clear Contracts** - Explicit backend and frontend schemas
6. **Validation** - Built-in schema validation with `isValidBackendSchema`

## Best Practices

1. **Never use `BackendUISchema` in components** - Always use `FrontendUISchema`
2. **Always use `safeTransformSchema`** - It includes validation and error handling
3. **Document backend changes** - Add comments when backend schema changes
4. **Test transformations** - Write tests for complex transformations
5. **Keep frontend schema stable** - Avoid changing it unless necessary
6. **Use default values** - Provide sensible defaults in transformations

## Migration Guide

To migrate existing code to use the adapter system:

1. Replace direct API type usage:
```typescript
// Before
import type { UISchema } from '@repo/sdui/core/types';

// After
import type { FrontendUISchema } from '@repo/sdui/types';
```

2. Add transformation in data fetching:
```typescript
// Before
const schema = data;

// After
import { safeTransformSchema } from '@repo/sdui/adapters';
const schema = safeTransformSchema(data);
```

3. Update component props:
```typescript
// Before
interface Props {
  schema: UISchema;
}

// After
interface Props {
  schema: FrontendUISchema;
}
```

## Troubleshooting

### Schema validation fails
Check the console for validation errors. Ensure the backend response matches `BackendUISchema` structure.

### Transformation returns null
The backend schema is invalid. Check `isValidBackendSchema` requirements.

### Components receive undefined values
Check that the transformer maps all required properties with appropriate defaults.

### TypeScript errors after backend changes
Update `BackendUISchema` types to match the new backend structure, then update the transformer.
