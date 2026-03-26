/**
 * Form Scene Component
 * 
 * Renders create and edit forms using the existing FormBuilder component.
 * Converts UI schema to FormBuilder configuration and handles form submission.
 * 
 * Features:
 * - Automatic form generation from schema
 * - Support for all form layouts (simple, sections, tabs)
 * - Integration with refine's data hooks
 * - Validation and error handling
 * - Success notifications and redirects
 * 
 * @module sdui/scenes/FormScene
 */

import { AlertCircle } from 'lucide-react';
import { FormBuilder } from '@/components/form-builder';
import { Skeleton, Alert, AlertDescription } from "@vivtel/ui/base";

import { UISchema } from '../core/types';
import { schemaToFormConfig, validateFormConfig } from '../mappers/schemaToFormConfig';
import type { FrontendUISchema } from '../types/frontend-schema.types';

/**
 * Form scene props
 */
export interface FormSceneProps {
  /** Frontend UI schema */
  schema: FrontendUISchema;
  /** Resource ID for edit mode (optional) */
  id?: string | number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Form Scene Component
 * 
 * Renders a dynamic form based on UI schema.
 * Automatically converts schema to FormBuilder configuration.
 * 
 * @param props - Component props
 * @returns Form scene component
 * 
 * @example
 * ```tsx
 * function UserCreate() {
 *   const { schema, isLoading } = useSchema('users', 'create');
 * 
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!schema) return null;
 * 
 *   return <FormScene schema={schema} />;
 * }
 * ```
 * 
 * @example
 * ```tsx
 * // Edit mode
 * function UserEdit() {
 *   const { id } = useParams();
 *   const { schema, isLoading } = useSchema('users', 'edit');
 * 
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!schema) return null;
 * 
 *   return <FormScene schema={schema} id={id} />;
 * }
 * ```
 */
export function FormScene({ schema, id, className }: FormSceneProps) {
  try {
    // Convert schema to form configuration
    const formConfig = schemaToFormConfig(schema);

    // Validate configuration
    if (!validateFormConfig(formConfig)) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Invalid form configuration. Please check the schema.
          </AlertDescription>
        </Alert>
      );
    }

    // Render form builder with converted configuration
    return (
      <div className={className}>
        <FormBuilder config={formConfig} id={id} />
      </div>
    );
  } catch (error: any) {
    // Handle conversion errors
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to render form: {error.message}
        </AlertDescription>
      </Alert>
    );
  }
}

/**
 * Form Scene Loading Component
 * 
 * Displays loading skeleton while schema is being fetched
 * 
 * @returns Loading skeleton
 */
export function FormSceneLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <div className="flex justify-end gap-3">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
}
