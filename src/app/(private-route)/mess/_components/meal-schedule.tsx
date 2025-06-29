"use client";
import { Clock, Utensils, Leaf, Drumstick } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { days, dummyMessSchedule } from "../dummy-mess-data";

export default function MealSchedule({ currentDay }: { currentDay: TDay }) {
  const currentDaySchedule = dummyMessSchedule[days.indexOf(currentDay)];

  const getMealTypeIcon = (type: TMealType) => {
    return type === "veg" ? (
      <Leaf className="h-4 w-4 text-green-600" />
    ) : (
      <Drumstick className="h-4 w-4 text-red-600" />
    );
  };

  const getMealTypeColor = (type: TMealType) => {
    return type === "veg"
      ? "bg-green-50 border-green-200"
      : "bg-red-50 border-red-200";
  };

  if (!currentDaySchedule || currentDaySchedule.meals.length === 0) {
    return (
      <div className=" section-style flex flex-col items-center justify-center py-12 text-center mt-8">
        <Utensils className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold  mb-2">No meals scheduled</h3>
        <p className="text-gray-500 max-w-sm">
          No meals are available for {currentDay}. Check back later or contact
          the mess management.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 section-style mt-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold  mb-2  capitalize">
          Today&apos;s Menu - {currentDay}
        </h2>
        <p className="text-muted-foreground">Fresh meals prepared with care</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {currentDaySchedule.meals.map((meal, index) => (
          <Card
            key={`${meal.name}-${index}`}
            className={`relative transition-all duration-200 hover:shadow-lg ${
              meal.status === "inactive" ? "opacity-60" : ""
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Utensils className="h-5 w-5 text-orange-500" />
                  <span className="capitalize">{meal.name}</span>{" "}
                </CardTitle>
                <Badge
                  variant={meal.status === "active" ? "default" : "secondary"}
                  className={
                    meal.status === "active"
                      ? "bg-green-100 text-green-800"
                      : ""
                  }
                >
                 <span className=" capitalize"> {meal.status}</span>
                </Badge>
              </div>

              {meal.description && (
                <p className="text-sm text-muted-foreground mt-1">{meal.description}</p>
              )}

              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                <Clock className="h-4 w-4" />
                <span className="font-medium">
                  {meal.timing.start} - {meal.timing.end}
                </span>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              <div className="space-y-4">
                {meal.entries.map((entry, entryIndex) => (
                  <div key={`${entry.type}-${entryIndex}`}>
                    <div
                      className={`rounded-lg border p-3 ${getMealTypeColor(entry.type)}`}
                    >
                      <div className="flex items-center gap-2 mb-2 text-neutral-900">
                        {getMealTypeIcon(entry.type)}
                        <span className="font-medium text-sm capitalize">
                          {entry.type === "veg"
                            ? "Vegetarian"
                            : "Non-Vegetarian"}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {entry.options.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className="flex items-center gap-2"
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                            <span className="text-sm text-gray-700">
                              {option}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {entryIndex < meal.entries.length - 1 && (
                      <Separator className="my-3" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>

            {meal.status === "inactive" && (
              <div className="absolute inset-0 bg-gray-50/50 rounded-lg flex items-center justify-center">
                <Badge
                  variant="secondary"
                  className="bg-gray-100 text-gray-600"
                >
                  Currently Unavailable
                </Badge>
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-green-600" />
            <span>Vegetarian</span>
          </div>
          <div className="flex items-center gap-2">
            <Drumstick className="h-4 w-4 text-red-600" />
            <span>Non-Vegetarian</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>Serving Times</span>
          </div>
        </div>
      </div>
    </div>
  );
}
