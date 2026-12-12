"use client";

import { useState } from "react";

interface DateRangePickerProps {
  departureDate: string;
  returnDate: string;
  onDepartureDateChange: (date: string) => void;
  onReturnDateChange: (date: string) => void;
  tripType: "roundtrip" | "oneway";
  onDone: () => void;
  hotel: boolean;
}

export default function DateRangePicker({
  departureDate,
  returnDate,
  onDepartureDateChange,
  onReturnDateChange,
  tripType,
  onDone,
  hotel,
}: DateRangePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = departureDate
      ? new Date(departureDate + "T12:00")
      : new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [selectingReturn, setSelectingReturn] = useState(
    Boolean(departureDate && !returnDate && tripType === "roundtrip"),
  );

  const formatFullDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    return { daysInMonth, startingDay, year, month };
  };

  const isDateDisabled = (year: number, month: number, day: number) => {
    const date = new Date(year, month, day);
    date.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isToday = (year: number, month: number, day: number) => {
    const today = new Date();
    return (
      year === today.getFullYear() &&
      month === today.getMonth() &&
      day === today.getDate()
    );
  };

  const isDateInRange = (year: number, month: number, day: number) => {
    if (!departureDate || !returnDate) return false;
    const date = new Date(year, month, day);
    const start = new Date(departureDate + "T00:00:00");
    const end = new Date(returnDate + "T00:00:00");
    return date > start && date < end;
  };

  const isDepartureDate = (year: number, month: number, day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return dateStr === departureDate;
  };

  const isReturnDate = (year: number, month: number, day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return dateStr === returnDate;
  };

  const handleDateClick = (year: number, month: number, day: number) => {
    if (isDateDisabled(year, month, day)) return;

    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    if (tripType === "oneway") {
      onDepartureDateChange(dateStr);
      onReturnDateChange("");
      onDone();
      return;
    }

    if (!selectingReturn || !departureDate) {
      onDepartureDateChange(dateStr);
      onReturnDateChange("");
      setSelectingReturn(true);
    } else {
      const selectedDate = new Date(year, month, day);
      const depDate = new Date(departureDate + "T00:00:00");

      if (selectedDate < depDate || (hotel && dateStr === departureDate)) {
        onDepartureDateChange(dateStr);
        onReturnDateChange("");
      } else {
        onReturnDateChange(dateStr);
        setSelectingReturn(false);
        onDone();
      }
    }
  };

  const goToPrevMonth = () => {
    const today = new Date();
    const newMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() - 1,
      1,
    );
    if (
      newMonth.getFullYear() > today.getFullYear() ||
      (newMonth.getFullYear() === today.getFullYear() &&
        newMonth.getMonth() >= today.getMonth())
    ) {
      setCurrentMonth(newMonth);
    }
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  };

  const canGoPrev = () => {
    const today = new Date();
    return (
      currentMonth.getFullYear() > today.getFullYear() ||
      (currentMonth.getFullYear() === today.getFullYear() &&
        currentMonth.getMonth() > today.getMonth())
    );
  };

  const renderMonth = (monthOffset: number) => {
    const displayDate = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + monthOffset,
      1,
    );
    const { daysInMonth, startingDay, year, month } =
      getDaysInMonth(displayDate);
    const monthName = displayDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const days = [];
    // Empty cells for days before the first of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-full h-10" />);
    }

    // Actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const disabled = isDateDisabled(year, month, day);
      const inRange = isDateInRange(year, month, day);
      const isDep = isDepartureDate(year, month, day);
      const isRet = isReturnDate(year, month, day);
      const todayDate = isToday(year, month, day);

      // Build class string
      let dayClasses =
        "w-full h-10 text-sm font-medium flex items-center justify-center transition-all ";

      if (disabled) {
        dayClasses += "text-gray-300 cursor-not-allowed ";
      } else if (isDep || isRet) {
        dayClasses += "bg-[#0f49bd] text-white rounded-full cursor-pointer ";
      } else if (inRange) {
        dayClasses +=
          "bg-[#e8f0fe] text-[#111318] cursor-pointer hover:bg-[#d4e4fc] ";
      } else {
        dayClasses +=
          "text-[#111318] rounded-full cursor-pointer hover:bg-gray-100 ";
      }

      days.push(
        <button
          key={day}
          aria-label={monthName + " " + day}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDateClick(year, month, day);
          }}
          disabled={disabled}
          className={dayClasses}
        >
          <span className="relative">
            {day}
            {todayDate && !isDep && !isRet && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#0f49bd] rounded-full" />
            )}
          </span>
        </button>,
      );
    }

    return (
      <div className="w-full">
        <div className="text-center font-semibold text-[#111318] mb-4">
          {monthName}
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <div
              key={d}
              className="w-full h-8 flex items-center justify-center text-xs font-semibold text-gray-400"
            >
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">{days}</div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canGoPrev()}
          onClick={goToPrevMonth}
          className="size-10 rounded-full bg-blue-50"
        >
          ←
        </button>
        <strong aria-live="polite">
          {selectingReturn
            ? hotel
              ? "Select check-out"
              : "Select return date"
            : hotel
              ? "Select check-in"
              : "Select departure"}
        </strong>
        <button
          type="button"
          aria-label="Next month"
          onClick={goToNextMonth}
          className="size-10 rounded-full bg-blue-50"
        >
          →
        </button>
      </div>
      {renderMonth(0)}
      <p>
        {formatFullDate(departureDate)}
        {returnDate && " → " + formatFullDate(returnDate)}
      </p>
      <button
        className="sky-cta"
        disabled={!departureDate || (tripType === "roundtrip" && !returnDate)}
        onClick={onDone}
      >
        Done
      </button>
    </div>
  );
}
