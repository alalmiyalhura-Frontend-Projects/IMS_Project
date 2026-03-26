# Server-Driven UI (SDUI) System

Complete implementation of Server-Driven UI for dynamic form and table generation.

## Overview

The SDUI system enables the backend to control the frontend UI structure, allowing for:

- ✅ Dynamic forms without frontend code changes
- ✅ Dynamic tables with filters and sorting
- ✅ Analytics dashboards with metrics and charts
- ✅ Automatic UI updates when backend schema changes
- ✅ Type-safe schema handling
- ✅ Efficient caching with ETag support
- ✅ Integration with existing components (FormBuilder, DataTable)

## Architecture

```
Backend API
    ↓
UI Schema (JSON)
    ↓
useSchema Hook (fetch & cache)
    ↓
Schema Mappers (convert to component configs)
    ↓
Scene Renderers (ListScene, FormScene, etc.)
    ↓
UI Components (FormBuilder, DataTable, Widgets)
```

## Quick Start

### 1. Basic Usage

```tsx
import { SDUIRenderer } from '@/sdui';

function UsersPage() {
  return <SDUIRenderer resource="users" scene="list" />;
}

function UserCreate() {
  return <SDUIRenderer resource="users" scene="create" />;
}

function UserEdit() {
  const { id } = useParams();
  return <SDUIRenderer resource="users" scene="edit" id={id} />;
}
```

### 2. Dynamic Routes

```tsx
import { DynamicResource } from '@/sdui/components/DynamicResource';

// In your routes configuration
<Route path="/:resource/*" element={<DynamicResource />} />

// This automatically handles:
// /users → list scene
// /users/create → create scene
// /users/123 → show scene
// /users/123/edit → edit scene
```

### 3. Custom Implementation

```tsx
import { useSchema, schemaToFormConfig } from '@/sdui';
import { FormBuilder } from '@/components/form-builder';

function CustomUserForm() {
  const { schema, isLoading, error } = useSchema('users', 'create');

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!schema) return null;

  const formConfig = schemaToFormConfig(schema);

  return <FormBuilder config={formConfig} />;
}
```

## Core Components

### SDUIRenderer

Main component that renders UI based on schema.

```tsx
<SDUIRenderer
  resource="users"      // Resource name
  scene="list"          // Scene type
  id={123}             // Optional: for edit/show scenes
  className="p-4"      // Optional: CSS classes
/>
```

### useSchema Hook

Fetches and caches UI schemas.

```tsx
const {
  schema,        // UI schema data
  isLoading,     // Loading state
  isCached,      // Is from cache
  error,         // Error if any
  refetch,       // Refetch function
  invalidate,    // Invalidate cache and refetch
} = useSchema('users', 'list', {
  enabled: true,
  refetchOnMount: true,
  cacheTTL: 3600000,
  onSuccess: (schema) => console.log('Loaded:', schema),
  onError: (error) => console.error('Failed:', error),
});
```

### useRegistry Hook

Fetches available resources.

```tsx
const { registry, isLoading, error } = useRegistry();

// registry.resources contains all available resources
Object.values(registry?.resources || {}).map(resource => (
  <Link key={resource.name} to={`/${resource.name}`}>
    {resource.label}
  </Link>
));
```

## Scene Types

### List Scene

Displays table with filters, sorting, and pagination.

```tsx
<SDUIRenderer resource="users" scene="list" />
```

Features:
- Dynamic columns from schema
- Filters (search, select, date range)
- Sorting and pagination
- Row actions (view, edit, delete)
- Bulk actions
- Export functionality

### Create Scene

Displays form for creating new records.

```tsx
<SDUIRenderer resource="users" scene="create" />
```

Features:
- Dynamic form fields from schema
- Validation rules
- Field types (text, select, date, etc.)
- Sections and tabs
- Submit and cancel actions

### Edit Scene

Displays form for editing existing records.

```tsx
<SDUIRenderer resource="users" scene="edit" id={userId} />
```

Features:
- Pre-populated form data
- Same as create scene
- Delete action

### Show Scene

Displays read-only record details.

```tsx
<SDUIRenderer resource="users" scene="show" id={userId} />
```

Features:
- Read-only fields
- Edit and delete actions
- Back to list action

### Analytics Scene

Displays dashboard with metrics and charts.

```tsx
<SDUIRenderer resource="dashboard" scene="overview" />
```

Features:
- Metric widgets (KPIs)
- Chart widgets (line, bar, pie, area)
- Responsive grid layout
- Auto-refresh capability

## Mappers

### schemaToFormConfig

Converts UI schema to FormBuilder configuration.

```tsx
import { schemaToFormConfig } from '@/sdui';

const formConfig = schemaToFormConfig(schema, recordId);
```

### schemaToTableConfig

Converts UI schema to table configuration.

```tsx
import { schemaToTableConfig } from '@/sdui';

const tableConfig = schemaToTableConfig(schema);
```

## Widgets

### MetricWidget

Displays a single metric value.

```tsx
<MetricWidget
  widget={{
    type: 'metric',
    key: 'total_users',
    label: 'Total Users',
    dataSource: '/api/metrics',
    valueKey: 'total_users',
    icon: 'users',
    color: 'blue'
  }}
/>
```

### ChartWidget

Displays charts (line, bar, pie, area).

```tsx
<ChartWidget
  widget={{
    type: 'chart',
    key: 'user_growth',
    label: 'User Growth',
    chartType: 'line',
    dataSource: '/api/charts/user-growth',
    xKey: 'date',
    yKey: 'count'
  }}
/>
```

## Utilities

### Schema Cache

```tsx
import {
  getFromCache,
  setInCache,
  invalidateCache,
  clearAllCache,
} from '@/sdui';

// Get cached schema
const cached = getFromCache('users', 'list');

// Invalidate cache
invalidateCache('users', 'list');

// Clear all cache
clearAllCache();
```

### Action Executor

```tsx
import {
  executeAction,
  executeRowAction,
  executeBulkAction,
} from '@/sdui';

// Execute row action
await executeRowAction(action, recordId, navigate);

// Execute bulk action
await executeBulkAction(action, selectedIds, navigate);
```

## Type Safety

All components are fully typed with TypeScript:

```tsx
import type {
  UISchema,
  SceneType,
  SchemaField,
  SchemaAction,
  SchemaWidget,
} from '@/sdui';
```

## Error Handling

The system includes comprehensive error handling:

```tsx
// Automatic error boundaries
<SDUIRendererSafe resource="users" scene="list" />

// Manual error handling
const { schema, error } = useSchema('users', 'list');

if (error) {
  return <div>Error: {error.message}</div>;
}
```

## Performance

- **Caching**: ETag-based caching reduces API calls
- **Lazy Loading**: Schemas loaded on demand
- **Memoization**: Components memoized for performance
- **Code Splitting**: Scenes loaded dynamically

## Best Practices

1. **Use SDUIRenderer for standard cases**
   ```tsx
   <SDUIRenderer resource="users" scene="list" />
   ```

2. **Use DynamicResource for catch-all routes**
   ```tsx
   <Route path="/:resource/*" element={<DynamicResource />} />
   ```

3. **Use useSchema for custom implementations**
   ```tsx
   const { schema } = useSchema('users', 'list');
   ```

4. **Invalidate cache after mutations**
   ```tsx
   import { invalidateCache } from '@/sdui';
   
   // After creating/updating/deleting
   invalidateCache('users');
   ```

5. **Handle loading and error states**
   ```tsx
   if (isLoading) return <LoadingSpinner />;
   if (error) return <ErrorMessage error={error} />;
   ```

## Integration with Existing Code

The SDUI system integrates seamlessly with existing components:

- **FormBuilder**: Used for create/edit scenes
- **DataTable**: Used for list scenes
- **shadcn/ui**: All UI components
- **refine.dev**: Data fetching hooks
- **react-router**: Navigation

## Examples

See `examples/` directory for complete examples:

- `examples/BasicUsage.tsx` - Simple usage
- `examples/CustomForm.tsx` - Custom form implementation
- `examples/DynamicRoutes.tsx` - Dynamic routing setup
- `examples/Dashboard.tsx` - Analytics dashboard

## API Reference

See individual component files for detailed API documentation.

## Troubleshooting

### Schema not loading

1. Check API endpoint is correct
2. Verify authentication token
3. Check network tab for errors
4. Clear cache: `clearAllCache()`

### Form not rendering

1. Validate schema structure
2. Check field types are supported
3. Verify FormBuilder is imported
4. Check console for errors

### Table not displaying data

1. Verify data format from API
2. Check column keys match data keys
3. Ensure refine data provider is configured
4. Check pagination settings

## Contributing

When adding new features:

1. Add types to `core/types.ts`
2. Update mappers if needed
3. Add tests
4. Update documentation
5. Add examples

## License

MIT
