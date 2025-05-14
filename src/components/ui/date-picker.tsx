"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  /** Initial selected date. Defaults to today if not provided */
  initialDate?: Date;
  /** Minimum selectable date */
  minDate?: Date;
  /** Maximum selectable date. Defaults to today if not provided */
  maxDate?: Date;
  /** Callback when date is selected */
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

  const handleSelect = (selectedDate: Date | undefined): void => {
    if (!selectedDate) return;

    let finalDate = selectedDate;
    console.log("Selected date:", selectedDate);
    if (maxDate && finalDate > maxDate) finalDate = maxDate;
    if (minDate && finalDate < minDate) finalDate = minDate;

    setDate(finalDate);
    onDateChange?.(finalDate);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={(e)=>{
      if(!isDisabled) setOpen(e);
    }} >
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
        <Calendar
          mode="single"
          selected={date}
          onSelect={handleSelect}
          disabled={ (d: Date) =>
            (maxDate && d > maxDate) || (minDate && d < minDate) ? true : false
          }
        />
      </PopoverContent>
    </Popover>
  );
}
