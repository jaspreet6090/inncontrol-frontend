"use client";
import { useState } from "react";
import MealSchedule from "./meal-schedule";
import { days } from "../dummy-mess-data";
import { Button } from "@/components/ui/button";

export default function Main() {
  const [currentDay, setCurrentDay] = useState<TDay>(
    new Date()
      .toLocaleString("en-US", { weekday: "long" })
      .toLowerCase() as TDay
  );
  return (
    <main className="container pb-16 pt-8 grid gap-4">
      <section className="section-style">
        <h2>Mess Management</h2>
      </section>

      <div className="flex flex-wrap justify-center mt-8">
        {days.map((day) => (
          <Button
            size={"lg"}
            className="capitalize m-1"
            key={day}
            onClick={() => setCurrentDay(day)}
            variant={currentDay === day ? "default" : "outline"}
          >
            {day}
          </Button>
        ))}
      </div>
      <MealSchedule currentDay={currentDay} />
    </main>
  );
}
