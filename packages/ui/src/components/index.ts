/**
 * UI Components
 *
 * Supports multiple import patterns:
 * 1. Namespace imports: import { Base, Refine } from '@vivtel/ui'
 * 2. Direct imports: import { Button } from '@vivtel/ui'
 * 3. Specific paths: import { Button } from '@vivtel/ui/components/base'
 *
 * Note: Components with naming conflicts (Breadcrumb, Toaster) are prefixed
 * in direct exports: BaseBreadcrumb, BaseToaster, RefineBreadcrumb, RefineToaster
 */

// Export namespaces
import * as Base from './base';
import * as Charts from './charts';
import * as Refine from './refine';
import * as Common from './common';

export { Base, Refine, Charts, Common };

export * from './base';
export * from './charts';
export * from './refine';
export * from './common';
