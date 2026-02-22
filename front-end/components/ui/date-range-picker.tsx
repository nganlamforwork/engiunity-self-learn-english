"use client"

import { endOfDay, endOfMonth, startOfDay, startOfMonth, subDays } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import * as React from "react"
import { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { formatFullTime, formatTime } from "@/lib/date-utils"
import { cn } from "@/lib/utils"

interface DatePickerWithRangeProps extends React.HTMLAttributes<HTMLDivElement> {
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
  placeholder?: string
}

export function DatePickerWithRange({
  className,
  date,
  setDate,
  placeholder = "Chọn khoảng thời gian"
}: DatePickerWithRangeProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [pendingDate, setPendingDate] = React.useState<DateRange | undefined>(date);

  // Sync pending date when popover opens
  React.useEffect(() => {
    if (isOpen) {
      setPendingDate(date);
    }
  }, [isOpen, date]);

  const handleApply = () => {
    setDate(pendingDate);
    setIsOpen(false);
  };

  const handleShortcut = (newDate: DateRange | undefined) => {
    setDate(newDate);
    setIsOpen(false);
  };
  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
            {date?.from ? (
              date.to ? (
                <>
                  {formatFullTime(date.from)} -{" "}
                  {formatFullTime(date.to)}
                </>
              ) : (
                formatFullTime(date.from)
              )
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex flex-col sm:flex-row">
            <div className="p-3 border-r bg-muted/10 flex flex-col gap-1 w-full sm:w-[150px]">
              <span className="text-sm font-bold text-muted-foreground mb-1 ml-1">Lối tắt</span>
               <Button 
                variant="ghost" 
                size="xs" 
                onClick={() => handleShortcut({ from: startOfDay(new Date()), to: endOfDay(new Date()) })}
              >
                Hôm nay
              </Button>
              <Button 
                variant="ghost" 
                size="xs" 
                onClick={() => {
                  const yesterday = subDays(new Date(), 1);
                  handleShortcut({ from: startOfDay(yesterday), to: endOfDay(yesterday) });
                }}
              >
                Hôm qua
              </Button>
              <Button 
                variant="ghost" 
                size="xs" 
                onClick={() => handleShortcut({ from: subDays(new Date(), 7), to: new Date() })}
              >
                7 ngày qua
              </Button>
              <Button 
                variant="ghost" 
                size="xs" 
                onClick={() => handleShortcut({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) })}
              >
                Tháng này
              </Button>
              
                <Button 
                  variant="destructive"
                  mode="subtle" 
                  size="xs" 
                  onClick={() => handleShortcut(undefined)}
                >
                  Toàn thời gian
                </Button>
            </div>
            <div>
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={pendingDate?.from}
                selected={pendingDate}
                onSelect={(newRange) => {
                  if (!newRange) {
                    setPendingDate(undefined);
                    return;
                  }
                  
                  // Preserve existing times if they exist
                  const updatedRange = { ...newRange };
                  if (updatedRange.from && pendingDate?.from) {
                    updatedRange.from.setHours(pendingDate.from.getHours(), pendingDate.from.getMinutes(), 0, 0);
                  }
                  if (updatedRange.to && pendingDate?.to) {
                    updatedRange.to.setHours(pendingDate.to.getHours(), pendingDate.to.getMinutes(), 59, 999);
                  } else if (updatedRange.to) {
                    // Default to end of day if newly selected
                    updatedRange.to.setHours(23, 59, 59, 999);
                  }
                  
                  setPendingDate(updatedRange);
                }}
                numberOfMonths={2}
              />
              
              <div className="p-2 border-t bg-muted flex gap-2 items-end">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-muted-foreground">Từ lúc</Label>
                    <Input 
                      type="time" 
                      value={pendingDate?.from ? formatTime(pendingDate.from) : "00:00"}
                      onChange={(e) => {
                        if (!pendingDate?.from) return;
                        const [hours, minutes] = e.target.value.split(":").map(Number);
                        const newFrom = new Date(pendingDate.from);
                        newFrom.setHours(hours, minutes, 0, 0);
                        setPendingDate({ ...pendingDate, from: newFrom });
                      }}
                      disabled={!pendingDate?.from}
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-muted-foreground">Đến lúc</Label>
                    <Input 
                      type="time" 
                      value={pendingDate?.to ? formatTime(pendingDate.to) : "23:59"}
                      onChange={(e) => {
                        const baseDate = pendingDate?.to || pendingDate?.from;
                        if (!baseDate) return;
                        const [hours, minutes] = e.target.value.split(":").map(Number);
                        const newTo = new Date(baseDate);
                        newTo.setHours(hours, minutes, 59, 999);
                        setPendingDate({ ...pendingDate, to: newTo });
                      }}
                      disabled={!pendingDate?.from}
                    />
                  </div>
                  <Button 
                    variant="ghost"
                    size="sm" 
                    onClick={handleApply}
                    disabled={!pendingDate?.from}
                  >
                    Áp dụng
                  </Button>
                </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
