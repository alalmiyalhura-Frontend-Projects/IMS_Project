/**
 * Combobox Component
 * 
 * A searchable select component built with Radix UI and cmdk.
 * Based on shadcn/ui Combobox pattern.
 * 
 * @module components/base/combobox
 */

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/utils";
import { Button } from "../button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../popover";

export interface ComboboxOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string | number;
  onValueChange?: (value: string | number) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  isLoading?: boolean;
  onSearchChange?: (search: string) => void;
  className?: string;
  hasMore?: boolean;
  onLoadMore?: () => void;
  total?: number;
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select option...",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  disabled = false,
  isLoading = false,
  onSearchChange,
  className,
  hasMore = false,
  onLoadMore,
  total,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const listRef = React.useRef<HTMLDivElement>(null);

  // Find selected option
  const selectedOption = options.find(
    (option) => option.value.toString() === value?.toString()
  );

  // Handle search change
  const handleSearchChange = (search: string) => {
    setSearchValue(search);
    onSearchChange?.(search);
  };

  // Handle select
  const handleSelect = (currentValue: string) => {
    const option = options.find(
      (opt) => opt.value.toString() === currentValue
    );
    if (option && !option.disabled) {
      onValueChange?.(option.value);
      setOpen(false);
      setSearchValue("");
    }
  };

  // Ref to track if we're currently loading more
  const isLoadingMoreRef = React.useRef(false);
  const lastScrollTopRef = React.useRef(0);

  // Handle scroll for infinite loading with debouncing
  const handleScroll = React.useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      const scrollTop = target.scrollTop;
      const scrollHeight = target.scrollHeight;
      const clientHeight = target.clientHeight;
      
      // Only trigger if scrolling down
      if (scrollTop <= lastScrollTopRef.current) {
        lastScrollTopRef.current = scrollTop;
        return;
      }
      
      lastScrollTopRef.current = scrollTop;
      
      // Calculate how close we are to the bottom
      const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;
      
      // Load more when scrolled 80% down and not already loading
      if (
        scrollPercentage > 0.8 && 
        hasMore && 
        !isLoading && 
        !isLoadingMoreRef.current &&
        onLoadMore
      ) {
        isLoadingMoreRef.current = true;
        onLoadMore();
        
        // Reset the flag after a short delay to allow the next load
        setTimeout(() => {
          isLoadingMoreRef.current = false;
        }, 500);
      }
    },
    [hasMore, isLoading, onLoadMore]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between",
            !selectedOption && "text-muted-foreground",
            className
          )}
          disabled={disabled || isLoading}
        >
          {isLoading ? (
            "Loading..."
          ) : selectedOption ? (
            selectedOption.label
          ) : (
            placeholder
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command shouldFilter={!onSearchChange}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchValue}
            onValueChange={handleSearchChange}
          />
          <CommandList 
            ref={listRef} 
            onScroll={handleScroll}
            className="max-h-[200px] min-h-[100px] overflow-y-auto"
          >
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value.toString()}
                  onSelect={handleSelect}
                  disabled={option.disabled}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value?.toString() === option.value.toString()
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
            {isLoading && (
              <div className="sticky bottom-0 bg-popover border-t px-2 py-2 text-center text-xs text-muted-foreground">
                Loading more...
              </div>
            )}
            {!isLoading && total !== undefined && options.length > 0 && (
              <div className="sticky bottom-0 bg-popover border-t px-2 py-1.5 text-center text-xs text-muted-foreground">
                {hasMore ? (
                  <>Showing {options.length} of {total} • Scroll for more</>
                ) : (
                  <>Showing all {total} results</>
                )}
              </div>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
