/**
 * Form Builder Context
 * 
 * Provides shared state and methods to all form components.
 * Manages form values, errors, validation, and conditional logic.
 * 
 * @module components/form-builder/form-context
 */

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { FormContextValue, FormMode, FieldConfig, ConditionalConfig } from "../../types/form-builder.type";

/**
 * Form context
 */
const FormContext = createContext<FormContextValue | undefined>(undefined);

/**
 * Form context provider props
 */
interface FormContextProviderProps {
  /** Form mode */
  mode: FormMode;
  /** Resource name */
  resource: string;
  /** Initial form values */
  initialValues?: Record<string, any>;
  /** Is form loading */
  isLoading?: boolean;
  /** Children components */
  children: ReactNode;
}

/**
 * Form Context Provider
 * 
 * Wraps form components and provides shared state and methods.
 * 
 * @param props - Provider props
 * @returns Provider component
 * 
 * @example
 * ```tsx
 * <FormContextProvider mode="create" resource="users">
 *   <FormFields />
 * </FormContextProvider>
 * ```
 */
export function FormContextProvider({
  mode,
  resource,
  initialValues = {},
  isLoading = false,
  children,
}: FormContextProviderProps) {
  const [values, setValues] = useState<Record<string, any>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting] = useState(false);

  // Update values when initialValues change (e.g., when edit data loads)
  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  /**
   * Set a field value
   * 
   * @param name - Field name
   * @param value - Field value
   */
  const setValue = useCallback((name: string, value: any) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear error when value changes
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, [errors]);

  /**
   * Set a field error
   * 
   * @param name - Field name
   * @param error - Error message
   */
  const setError = useCallback((name: string, error: string) => {
    setErrors((prev) => ({ ...prev, [name]: error }));
  }, []);

  /**
   * Clear a field error
   * 
   * @param name - Field name
   */
  const clearError = useCallback((name: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  }, []);

  /**
   * Get a field value
   * 
   * @param name - Field name
   * @returns Field value
   */
  const getValue = useCallback((name: string) => {
    return values[name];
  }, [values]);

  /**
   * Evaluate a conditional expression
   * 
   * @param condition - Conditional configuration
   * @returns Whether condition is met
   */
  const evaluateCondition = useCallback((condition: ConditionalConfig): boolean => {
    const fieldValue = values[condition.field];

    switch (condition.operator) {
      case "equals":
        return fieldValue === condition.value;
      case "notEquals":
        return fieldValue !== condition.value;
      case "contains":
        return String(fieldValue).includes(String(condition.value));
      case "notContains":
        return !String(fieldValue).includes(String(condition.value));
      case "greaterThan":
        return Number(fieldValue) > Number(condition.value);
      case "lessThan":
        return Number(fieldValue) < Number(condition.value);
      case "in":
        return Array.isArray(condition.value) && condition.value.includes(fieldValue);
      case "notIn":
        return Array.isArray(condition.value) && !condition.value.includes(fieldValue);
      case "isEmpty":
        return !fieldValue || fieldValue === "" || (Array.isArray(fieldValue) && fieldValue.length === 0);
      case "isNotEmpty":
        return !!fieldValue && fieldValue !== "" && (!Array.isArray(fieldValue) || fieldValue.length > 0);
      default:
        return true;
    }
  }, [values]);

  /**
   * Check if a field should be visible based on conditional logic
   * 
   * @param field - Field configuration
   * @returns Whether field should be visible
   */
  const isFieldVisible = useCallback((field: FieldConfig): boolean => {
    if (!field.conditional) {
      return true;
    }

    // Evaluate main condition
    const mainConditionMet = evaluateCondition(field.conditional);

    // If there are additional conditions, all must be met (AND logic)
    if (field.conditional.conditions && field.conditional.conditions.length > 0) {
      const allConditionsMet = field.conditional.conditions.every((cond) =>
        evaluateCondition({
          field: cond.field,
          operator: cond.operator,
          value: cond.value,
        })
      );
      return mainConditionMet && allConditionsMet;
    }

    return mainConditionMet;
  }, [evaluateCondition]);

  /**
   * Validate a field value
   * 
   * @param field - Field configuration
   * @param value - Field value
   * @returns Error message or undefined if valid
   */
  const validateField = useCallback((field: FieldConfig, value: any): string | undefined => {
    // Skip validation if field is not visible
    if (!isFieldVisible(field)) {
      return undefined;
    }

    // Required validation
    if (field.required) {
      if (value === undefined || value === null || value === "") {
        return `${field.label} is required`;
      }
      if (Array.isArray(value) && value.length === 0) {
        return `${field.label} is required`;
      }
    }

    // Skip other validations if value is empty and not required
    if (!value && !field.required) {
      return undefined;
    }

    // Custom validation rules
    if (field.validation) {
      for (const rule of field.validation) {
        switch (rule.type) {
          case "required":
            if (!value || value === "") {
              return rule.message;
            }
            break;

          case "email":
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(String(value))) {
              return rule.message;
            }
            break;

          case "url":
            try {
              new URL(String(value));
            } catch {
              return rule.message;
            }
            break;

          case "min":
            if (Number(value) < Number(rule.value)) {
              return rule.message;
            }
            break;

          case "max":
            if (Number(value) > Number(rule.value)) {
              return rule.message;
            }
            break;

          case "minLength":
            if (String(value).length < Number(rule.value)) {
              return rule.message;
            }
            break;

          case "maxLength":
            if (String(value).length > Number(rule.value)) {
              return rule.message;
            }
            break;

          case "pattern":
            if (rule.pattern && !rule.pattern.test(String(value))) {
              return rule.message;
            }
            break;

          case "custom":
            if (rule.validator && !rule.validator(value, values)) {
              return rule.message;
            }
            break;
        }
      }
    }

    return undefined;
  }, [values, isFieldVisible]);

  const contextValue: FormContextValue = {
    mode,
    resource,
    values,
    errors,
    isSubmitting,
    isLoading,
    setValue,
    setError,
    clearError,
    getValue,
    isFieldVisible,
    validateField,
  };

  return (
    <FormContext.Provider value={contextValue}>
      {children}
    </FormContext.Provider>
  );
}

/**
 * Hook to access form context
 * 
 * @returns Form context value
 * @throws Error if used outside FormContextProvider
 * 
 * @example
 * ```tsx
 * const { values, setValue, errors } = useFormContext();
 * ```
 */
export function useFormContext(): FormContextValue {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error("useFormContext must be used within FormContextProvider");
  }
  return context;
}
