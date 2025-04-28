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
  /** Maximum selectable date. Defaults to today if not provided */
  maxDate?: Date;
  /** Callback when date is selected */
  onDateChange?: (date: Date) => void;
}

export function DatePicker({
  initialDate,
  maxDate = new Date(),
  onDateChange,
}: DatePickerProps) {
  const [date, setDate] = React.useState<Date | undefined>(
    initialDate ?? undefined
  );
  const [open, setOpen] = React.useState(false);

  const handleSelect = (selectedDate: Date | undefined) => {
    console.log("selectedDate", selectedDate);
    if (!selectedDate) return; // If somehow undefined, just ignore.

    let finalDate = selectedDate;

    if (maxDate && selectedDate > maxDate) {
      finalDate = maxDate;
    }
    console.log(finalDate);

    setDate(finalDate);
    onDateChange?.(finalDate);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          
          mode="single"
          selected={date}
          onSelect={(d) => handleSelect(d)}
          initialFocus
          disabled={(d) => !!(maxDate && d > maxDate)}
        />
      </PopoverContent>
    </Popover>
  );
}
