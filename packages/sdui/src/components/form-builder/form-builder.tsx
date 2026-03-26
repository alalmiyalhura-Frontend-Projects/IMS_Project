/**
 * Form Builder Component
 * 
 * Main form component that handles create and edit operations.
 * Supports three layout modes: simple, sections, and tabs.
 * Automatically handles data loading, validation, and submission.
 * 
 * @module components/form-builder/form-builder
 */

import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { useOne, useCreate, useUpdate } from "@/hooks";
import { Button } from "@vivtel/ui/base";
import { Card, CardContent } from"@vivtel/ui/base";
import { Save, X, Loader2 } from "lucide-react";
import { sonner } from "@vivtel/ui/utils";
import { FormBuilderProps, FieldConfig } from "../../types/form-builder.type";
import { FormContextProvider, useFormContext } from "./form-context";
import { FormField } from "./form-field";
import { FormSection } from "./form-section";
import { FormTabs } from "./form-tabs";

/**
 * Form Builder Component
 * 
 * Comprehensive form component for creating and editing resources.
 * Handles data loading, validation, submission, and navigation.
 * 
 * @param props - Component props
 * @returns Form component
 * 
 * @example
 * ```tsx
 * <FormBuilder
 *   config={{
 *     mode: 'create',
 *     resource: 'users',
 *     layout: 'sections',
 *     sections: [...]
 *   }}
 * />
 * ```
 */
export function FormBuilder({ config, id, initialValues, className = "" }: FormBuilderProps) {
  const navigate = useNavigate();

  /**
   * Get all fields from configuration
   * 
   * @returns Array of all field configurations
   */
  const getAllFields = useCallback((): FieldConfig[] => {
    const fields: FieldConfig[] = [];

    if (config.layout === "simple" && config.fields) {
      fields.push(...config.fields);
    } else if (config.layout === "sections" && config.sections) {
      config.sections.forEach((section) => {
        fields.push(...section.fields);
      });
    } else if (config.layout === "tabs" && config.tabs) {
      config.tabs.forEach((tab) => {
        if (tab.sections) {
          tab.sections.forEach((section) => {
            fields.push(...section.fields);
          });
        }
        if (tab.fields) {
          fields.push(...tab.fields);
        }
      });
    }

    return fields;
  }, [config]);

  // Prepare initial values for context with default values from fields
  const [contextInitialValues, setContextInitialValues] = useState<Record<string, any>>(() => {
    const defaults: Record<string, any> = {};
    const allFields = getAllFields();
    
    allFields.forEach((field) => {
      if (field.defaultValue !== undefined) {
        defaults[field.name] = field.defaultValue;
      }
    });
    
    return { ...defaults, ...(initialValues || {}) };
  });

  // Fetch data for edit mode
  const { data: existingData, isLoading: isLoadingData } = useOne({
    resource: config.resource,
    id: id!,
    queryOptions: {
      enabled: config.mode === "edit" && !!id,
    },
  });

  // Create and update mutations
  const { mutateAsync: createMutation, isLoading: isCreating } = useCreate();
  const { mutateAsync: updateMutation, isLoading: isUpdating } = useUpdate();

  const isSubmitting = isCreating || isUpdating;

  /**
   * Load data into form when editing
   */
  useEffect(() => {
    if (config.mode === "edit" && existingData) {
      const loadedData = config.afterLoad
        ? config.afterLoad(existingData)
        : existingData;

      // Apply input transformations to loaded data
      const transformedData = applyInputTransformations(loadedData);
      setContextInitialValues(transformedData);
    }
  }, [existingData, config]);

  /**
   * Apply input transformations to loaded data
   * 
   * @param data - Raw data from API
   * @returns Transformed data
   */
  const applyInputTransformations = (data: Record<string, any>): Record<string, any> => {
    const transformed = { ...data };
    const allFields = getAllFields();

    allFields.forEach((field) => {
      if (field.transform?.input && transformed[field.name] !== undefined) {
        transformed[field.name] = field.transform.input(transformed[field.name]);
      }
    });

    return transformed;
  };

  /**
   * Apply output transformations before submission
   * 
   * @param data - Form data
   * @returns Transformed data
   */
  const applyOutputTransformations = (data: Record<string, any>): Record<string, any> => {
    const transformed = { ...data };
    const allFields = getAllFields();

    allFields.forEach((field) => {
      if (field.transform?.output && transformed[field.name] !== undefined) {
        transformed[field.name] = field.transform.output(transformed[field.name]);
      }
    });

    return transformed;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (submitValues: Record<string, any>) => {
    // Note: Validation is now handled in FormContent component
    // which has access to form context

    // Apply transformations
    let submitData = applyOutputTransformations(submitValues);

    // Apply beforeSubmit transformation
    if (config.beforeSubmit) {
      submitData = config.beforeSubmit(submitData);
    }

    // Custom submit handler
    if (config.onSubmit) {
      try {
        await config.onSubmit(submitData);
        handleSuccess(submitData);
      } catch (error: any) {
        handleError(error);
      }
      return;
    }

    // Default submit logic
    if (config.mode === "create") {
      try {
        const data = await createMutation({
          resource: config.resource,
          values: submitData,
        });
        handleSuccess(data);
      } catch (error: any) {
        handleError(error);
      }
    } else {
      try {
        const data = await updateMutation({
          resource: config.resource,
          id: id!,
          values: submitData,
        });
        handleSuccess(data);
      } catch (error: any) {
        handleError(error);
      }
    }
  };

  /**
   * Handle successful submission
   * 
   * @param data - Response data
   */
  const handleSuccess = (data: any) => {
    // Show success notification
    if (config.showSuccessNotification !== false) {
      const message = config.successMessage ||
        `${config.mode === "create" ? "Created" : "Updated"} successfully`;
      sonner.success(message);
    }

    // Call success callback
    if (config.onSuccess) {
      config.onSuccess(data);
    }

    // Handle redirect
    if (config.redirectTo) {
      const redirectPath = typeof config.redirectTo === "function"
        ? config.redirectTo(data)
        : config.redirectTo;
      navigate(redirectPath);
    } else {
      // Default redirect to list page
      navigate(`/${config.resource}`);
    }
  };

  /**
   * Handle submission error
   * 
   * @param error - Error object
   */
  const handleError = (error: any) => {
    sonner.error(error?.message || "An error occurred");

    if (config.onError) {
      config.onError(error);
    }
  };

  /**
   * Handle cancel button
   */
  const handleCancel = () => {
    navigate(`/${config.resource}`);
  };

  // Show loading state
  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <FormContextProvider
      mode={config.mode}
      resource={config.resource}
      initialValues={contextInitialValues}
      isLoading={isLoadingData}
    >
      <FormContent
        config={config}
        className={className}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isSubmitting}
        getAllFields={getAllFields}
      />
    </FormContextProvider>
  );
}

/**
 * Form Content Component (needs access to form context)
 */
function FormContent({
  config,
  className,
  onSubmit,
  onCancel,
  isSubmitting,
  getAllFields,
}: {
  config: any;
  className: string;
  onSubmit: (values: Record<string, any>) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  getAllFields: () => FieldConfig[];
}) {
  const { setError, values } = useFormContext();

  /**
   * Validate all fields and set errors in context
   * 
   * @returns Whether form is valid
   */
  const validateAndSetErrors = (): boolean => {
    const allFields = getAllFields();
    const errors: Record<string, string> = {};
    let hasErrors = false;

    allFields.forEach((field) => {
      if (field.required) {
        const value = values[field.name];
        if (value === undefined || value === null || value === "") {
          const errorMsg = `${field.label} is required`;
          errors[field.name] = errorMsg;
          setError(field.name, errorMsg);
          hasErrors = true;
        }
      }
    });

    return !hasErrors;
  };

  /**
   * Handle form submission with validation
   */
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate and set errors
    const isValid = validateAndSetErrors();
    if (!isValid) {
      sonner.error("Please fix the errors in the form");
      return;
    }

    // Call parent submit handler with current form values
    await onSubmit(values);
  };

  /**
   * Render form content based on layout
   */
  const renderFormContent = () => {
    if (config.layout === "simple" && config.fields) {
      return (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {config.fields.map((field: FieldConfig) => (
                <FormField key={field.name} field={field} />
              ))}
            </div>
          </CardContent>
        </Card>
      );
    }

    if (config.layout === "sections" && config.sections) {
      return (
        <div className="space-y-6">
          {config.sections.map((section: any, index: number) => (
            <FormSection key={index} section={section} />
          ))}
        </div>
      );
    }

    if (config.layout === "tabs" && config.tabs) {
      return <FormTabs tabs={config.tabs} />;
    }

    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-destructive">Invalid form configuration</p>
        </CardContent>
      </Card>
    );
  };

  return (
    <form onSubmit={handleFormSubmit} className={`space-y-6 ${className}`}>
      {renderFormContent()}

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t">
        {(config.showCancel !== false) && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            <X className="mr-2 h-4 w-4" />
            {config.cancelLabel || "Cancel"}
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {config.mode === "create" ? "Creating..." : "Updating..."}
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {config.submitLabel || (config.mode === "create" ? "Create" : "Update")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
