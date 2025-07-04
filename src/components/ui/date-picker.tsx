"use client";

import * as React from "react";
import { format, getYear, getMonth } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import {
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DatePickerProps {
  initialDate?: Date;
  minDate?: Date;
  maxDate?: Date;
  onDateChange?: (date: Date) => void;
  isDisabled?: boolean;
}

export function DatePicker({
  initialDate,
  minDate,
  maxDate = new Date(),
  onDateChange,
  isDisabled,
}: DatePickerProps): React.JSX.Element {
  const [date, setDate] = React.useState<Date | undefined>(initialDate);
  const [open, setOpen] = React.useState<boolean>(false);
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    initialDate || new Date()
  );

  const handleSelect = (selectedDate: Date | undefined): void => {
    if (!selectedDate) return;

    let finalDate = selectedDate;
    if (maxDate && finalDate > maxDate) finalDate = maxDate;
    if (minDate && finalDate < minDate) finalDate = minDate;

    setDate(finalDate);
    onDateChange?.(finalDate);
    setOpen(false);
  };

  const years = Array.from(
    { length: getYear(new Date()) - 1950 + 1 },
    (_, i) => 1950 + i
  );

  const months = Array.from({ length: 12 }, (_, i) => i);

  const handleMonthChange = (month: number) => {
    const updated = new Date(currentMonth);
    updated.setMonth(month);
    setCurrentMonth(updated);
  };

  const handleYearChange = (year: number) => {
    const updated = new Date(currentMonth);
    updated.setFullYear(year);
    setCurrentMonth(updated);
  };

  return (
    <Popover open={open} onOpenChange={(e) => !isDisabled && setOpen(e)}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground",
            isDisabled && "cursor-not-allowed"
          )}
          aria-label="Pick a date"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div className="flex justify-between items-center p-2 space-x-2">
          <Select
            value={String(getMonth(currentMonth))}
            onValueChange={(val) => handleMonthChange(parseInt(val))}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {months.map((month) => (
                <SelectItem key={month} value={String(month)}>
                  {format(new Date(2020, month, 1), "MMMM")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(getYear(currentMonth))}
            onValueChange={(val) => handleYearChange(parseInt(val))}
          >
            <SelectTrigger className="w-[100px] ">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {years.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Calendar
          mode="single"
          selected={date}
          onSelect={handleSelect}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          disabled={(d: Date) => {
            if (maxDate && d > maxDate) return true;
            if (minDate && d < minDate) return true;
            return false;
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
