/**
 * Action Button Component
 *
 * Renders action buttons with support for:
 * - Simple buttons
 * - Dropdown menus
 * - Nested dropdowns (sub-menus)
 * - Dividers
 *
 * @module sdui/components/actions/ActionButton
 */

import { useState } from "react";
import { useNavigate } from "react-router";
import * as Icons from "lucide-react";

import { Button } from "@vivtel/ui/base";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@vivtel/ui/base";
import { SchemaAction } from "../../core/types";
import { useCustomMutation } from "@refinedev/core";
import { executeAction } from "../../utils/actionExecutor";

export interface ActionButtonProps {
  action: SchemaAction;
  onActionComplete?: () => void;
}

/**
 * Get icon component by name
 */
function getIcon(iconName?: string) {
  if (!iconName) return null;
  const IconComponent = (Icons as any)[iconName];
  return IconComponent ? <IconComponent className="h-4 w-4" /> : null;
}

/**
 * Action Button Component
 */
export function ActionButton({ action, onActionComplete }: ActionButtonProps) {
  const navigate = useNavigate();
  const { mutateAsync } = useCustomMutation();
  const [isOpen, setIsOpen] = useState(false);

  const handleAction = async (actionToExecute: SchemaAction) => {
    await executeAction(actionToExecute, {}, { navigate }, mutateAsync);
    setIsOpen(false);
    onActionComplete?.();
  };

  // Render divider
  if (action.type === "divider") {
    return null; // Dividers are handled within dropdown menus
  }

  // Render dropdown with sub-actions
  if (action.type === "dropdown" && action.sub_actions) {
    return (
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant={action.variant as any}>
            {getIcon(action.icon)}
            {action.icon && <span className="ml-2">{action.label}</span>}
            {!action.icon && action.label}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {action.sub_actions.map((subAction) => (
            <ActionMenuItem
              key={subAction.key}
              action={subAction}
              onAction={handleAction}
            />
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Render simple button
  return (
    <Button
      variant={action.variant as any}
      onClick={() => handleAction(action)}
    >
      {getIcon(action.icon)}
      {action.icon && <span className="ml-2">{action.label}</span>}
      {!action.icon && action.label}
    </Button>
  );
}

/**
 * Action Menu Item Component
 * Handles rendering of dropdown menu items including nested sub-menus
 */
interface ActionMenuItemProps {
  action: SchemaAction;
  onAction: (action: SchemaAction) => void;
}

function ActionMenuItem({ action, onAction }: ActionMenuItemProps) {
  // Render divider
  if (action.type === "divider") {
    return <DropdownMenuSeparator />;
  }

  // Render nested dropdown (sub-menu)
  if (action.type === "dropdown" && action.sub_actions) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          {getIcon(action.icon)}
          {action.icon && <span className="ml-2">{action.label}</span>}
          {!action.icon && action.label}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          {action.sub_actions.map((subAction) => (
            <ActionMenuItem
              key={subAction.key}
              action={subAction}
              onAction={onAction}
            />
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }

  // Render menu item
  return (
    <DropdownMenuItem onClick={() => onAction(action)}>
      {getIcon(action.icon)}
      {action.icon && <span className="ml-2">{action.label}</span>}
      {!action.icon && action.label}
      {action.description && (
        <span className="ml-auto text-xs text-muted-foreground">
          {action.description}
        </span>
      )}
    </DropdownMenuItem>
  );
}
