/**
 * Language Switcher Component
 *
 * Dropdown component for switching between supported languages.
 * Displays language name, flag, and handles language changes.
 *
 * @module providers/i18n/components/language-switcher
 */

import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@vivtel/ui/base";
import { Button } from "@vivtel/ui/base";
import { Check, Languages } from "lucide-react";
import { useTranslation } from "@refinedev/core";

/**
 * Language Switcher Component
 *
 * Provides a dropdown menu for selecting the application language.
 * Shows current language with flag and allows switching to other languages.
 *
 * @returns Language switcher dropdown
 *
 * @example
 * ```tsx
 * <LanguageSwitcher />
 * ```
 */
export function LanguageSwitcher() {
  const { translate, getLocale, changeLocale } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Languages className="h-5 w-5" />
          <span className="sr-only">Switch language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {supportedLanguages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => changeLanguage(language.code)}
            className="gap-2 cursor-pointer"
          >
            <span className="text-lg">{language.flag}</span>
            <span className="flex-1">{language.name}</span>
            {currentLanguage === language.code && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
