/**
 * Filter Renderer Component
 *
 * Dynamically renders filter inputs based on schema configuration.
 * Supports text, select, multiselect, date range, switch, and other filter types.
 * Handles both static and dynamic select options.
 *
 * @module sdui/components/filters/FilterRenderer
 */

import { Input } from "@vivtel/ui/base";
import { Label } from "@vivtel/ui/base";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@vivtel/ui/base";
import { Calendar } from "@vivtel/ui/base";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@vivtel/ui/base";
import { Button } from "@vivtel/ui/base";
import { Switch } from "@vivtel/ui/base";
import { CalendarIcon, Search, X } from 'lucide-react';
import { cn } from '@vivtel/ui/utils';
import { format } from 'date-fns';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useSelectOptions } from '@/hooks/use-select-options';
import { Skeleton } from "@vivtel/ui/base";
import { Badge } from "@vivtel/ui/base";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterConfig {
  key: string;
  type: 'text' | 'select' | 'multiselect' | 'daterange' | 'date' | 'number' | 'switch';
  label: string;
  placeholder?: string;
  options?: FilterOption[];
  dataSource?: string;
  valueKey?: string;
  labelKey?: string;
}

interface FilterRendererProps {
  filter: FilterConfig;
  value: any;
  onChange: (value: any) => void;
}

export function FilterRenderer({ filter, value, onChange }: FilterRendererProps) {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(value);
  const [isOpen, setIsOpen] = useState(false);

  // Use dynamic options if dataSource is provided
  const {
    options: dynamicOptions,
    isLoading: isLoadingOptions,
  } = useSelectOptions({
    dataSource: filter.dataSource,
    valueKey: filter.valueKey,
    labelKey: filter.labelKey,
    enabled: (filter.type === 'select' || filter.type === 'multiselect') && !!filter.dataSource,
  });

  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
    onChange(range);
  };

  const handleMultiSelectToggle = (optionValue: string) => {
    const currentValues = Array.isArray(value) ? value : [];
    const newValues = currentValues.includes(optionValue)
      ? currentValues.filter((v: string) => v !== optionValue)
      : [...currentValues, optionValue];
    onChange(newValues);
  };

  const handleMultiSelectRemove = (optionValue: string) => {
    const currentValues = Array.isArray(value) ? value : [];
    onChange(currentValues.filter((v: string) => v !== optionValue));
  };

  switch (filter.type) {
    case 'text':
      return (
        <div className="space-y-2">
          <Label htmlFor={filter.key} className="text-sm font-medium">
            {filter.label}
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id={filter.key}
              type="text"
              placeholder={filter.placeholder || filter.label}
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      );

    case 'multiselect':
      // Determine which options to use: static or dynamic
      const multiselectOptions = filter.dataSource ? dynamicOptions : (filter.options || []);
      const selectedValues = Array.isArray(value) ? value : [];

      if (isLoadingOptions) {
        return (
          <div className="space-y-2">
            <Label className="text-sm font-medium">{filter.label}</Label>
            <Skeleton className="h-10 w-full" />
          </div>
        );
      }

      return (
        <div className="space-y-2">
          <Label className="text-sm font-medium">{filter.label}</Label>
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                {selectedValues.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {selectedValues.slice(0, 2).map((val: string) => {
                      const option = multiselectOptions.find((opt: any) => opt.value === val);
                      return (
                        <Badge key={val} variant="secondary" className="text-xs">
                          {option?.label || val}
                        </Badge>
                      );
                    })}
                    {selectedValues.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{selectedValues.length - 2} more
                      </Badge>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground">
                    {filter.placeholder || `Select ${filter.label}`}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start">
              <div className="max-h-64 overflow-y-auto p-2">
                {multiselectOptions.map((option: any) => (
                  <div
                    key={option.value}
                    className={cn(
                      "flex items-center space-x-2 rounded-sm px-2 py-1.5 cursor-pointer hover:bg-accent",
                      selectedValues.includes(option.value) && "bg-accent"
                    )}
                    onClick={() => handleMultiSelectToggle(option.value)}
                  >
                    <div className={cn(
                      "h-4 w-4 border rounded-sm flex items-center justify-center",
                      selectedValues.includes(option.value) && "bg-primary border-primary"
                    )}>
                      {selectedValues.includes(option.value) && (
                        <div className="h-2 w-2 bg-white rounded-sm" />
                      )}
                    </div>
                    <span className="text-sm">{option.label}</span>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          {selectedValues.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {selectedValues.map((val: string) => {
                const option = multiselectOptions.find((opt: any) => opt.value === val);
                return (
                  <Badge key={val} variant="secondary" className="text-xs">
                    {option?.label || val}
                    <X
                      className="ml-1 h-3 w-3 cursor-pointer"
                      onClick={() => handleMultiSelectRemove(val)}
                    />
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      );

    case 'select':
      // Determine which options to use: static or dynamic
      const selectOptions = filter.dataSource ? dynamicOptions : (filter.options || []);

      if (isLoadingOptions) {
        return (
          <div className="space-y-2">
            <Label className="text-sm font-medium">{filter.label}</Label>
            <Skeleton className="h-10 w-full" />
          </div>
        );
      }

      return (
        <div className="space-y-2">
          <Label htmlFor={filter.key} className="text-sm font-medium">
            {filter.label}
          </Label>
          <Select value={value || ''} onValueChange={onChange}>
            <SelectTrigger id={filter.key}>
              <SelectValue placeholder={filter.placeholder || `Select ${filter.label}`} />
            </SelectTrigger>
            <SelectContent>
              {selectOptions.map((option: any) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );

    case 'daterange':
      return (
        <div className="space-y-2">
          <Label className="text-sm font-medium">{filter.label}</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !dateRange && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, 'LLL dd, y')} -{' '}
                      {format(dateRange.to, 'LLL dd, y')}
                    </>
                  ) : (
                    format(dateRange.from, 'LLL dd, y')
                  )
                ) : (
                  <span>{filter.placeholder || 'Pick a date range'}</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={handleDateRangeChange}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
      );

    case 'date':
      return (
        <div className="space-y-2">
          <Label htmlFor={filter.key} className="text-sm font-medium">
            {filter.label}
          </Label>
          <Input
            id={filter.key}
            type="date"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      );

    case 'number':
      return (
        <div className="space-y-2">
          <Label htmlFor={filter.key} className="text-sm font-medium">
            {filter.label}
          </Label>
          <Input
            id={filter.key}
            type="number"
            placeholder={filter.placeholder || filter.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      );

    case 'switch':
      return (
        <div className="flex items-center space-x-2">
          <Switch
            id={filter.key}
            checked={value || false}
            onCheckedChange={onChange}
          />
          <Label htmlFor={filter.key} className="text-sm font-medium cursor-pointer">
            {filter.label}
          </Label>
        </div>
      );

    default:
      return null;
  }
}
