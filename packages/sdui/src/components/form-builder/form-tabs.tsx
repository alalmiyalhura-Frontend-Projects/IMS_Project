/**
 * Form Tabs Component
 * 
 * Organizes form fields into tabs for better organization of complex forms.
 * Each tab can contain sections or direct fields.
 * 
 * @module components/form-builder/form-tabs
 */

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@vivtel/ui/base";
import { Badge } from "@vivtel/ui/base";
import { TabConfig } from "../../types/form-builder.type";
import { FormSection } from "./form-section";
import { FormField } from "./form-field";
import { useFormContext } from "./form-context";

/**
 * Form tabs props
 */
interface FormTabsProps {
  /** Tab configurations */
  tabs: TabConfig[];
  /** Additional CSS classes */
  className?: string;
}

/**
 * Form Tabs Component
 * 
 * Renders form fields organized into tabs.
 * Supports tabs with sections or direct fields.
 * 
 * @param props - Component props
 * @returns Tabs component
 * 
 * @example
 * ```tsx
 * <FormTabs
 *   tabs={[
 *     {
 *       id: 'basic',
 *       label: 'Basic Info',
 *       sections: [...]
 *     },
 *     {
 *       id: 'advanced',
 *       label: 'Advanced',
 *       fields: [...]
 *     }
 *   ]}
 * />
 * ```
 */
export function FormTabs({ tabs, className = "" }: FormTabsProps) {
  const { errors } = useFormContext();
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || "");

  /**
   * Count errors in a tab
   * 
   * @param tab - Tab configuration
   * @returns Number of errors in tab
   */
  const getTabErrorCount = (tab: TabConfig): number => {
    let errorCount = 0;

    // Count errors in sections
    if (tab.sections) {
      tab.sections.forEach((section) => {
        section.fields.forEach((field) => {
          if (errors[field.name]) {
            errorCount++;
          }
        });
      });
    }

    // Count errors in direct fields
    if (tab.fields) {
      tab.fields.forEach((field) => {
        if (errors[field.name]) {
          errorCount++;
        }
      });
    }

    return errorCount;
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className={className}>
      <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
        {tabs.map((tab) => {
          const errorCount = getTabErrorCount(tab);
          
          return (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              disabled={tab.disabled}
              className="flex items-center gap-2"
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <Badge variant="secondary" className="ml-1">
                  {tab.badge}
                </Badge>
              )}
              {errorCount > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {errorCount}
                </Badge>
              )}
            </TabsTrigger>
          );
        })}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="space-y-6 mt-6">
          {/* Render sections if present */}
          {tab.sections && tab.sections.map((section, index) => (
            <FormSection key={index} section={section} />
          ))}

          {/* Render direct fields if present */}
          {tab.fields && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tab.fields.map((field) => (
                <FormField key={field.name} field={field} />
              ))}
            </div>
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
