"use client";
import { Clock, Utensils, Leaf, Drumstick } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useGetMess from "../_hooks/use-get-mess";
import { useEffect } from "react";
import { useMessStore } from "../_hooks/use-mess-store";
import { mealTypes } from "@/constants/mess-config";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Image from "next/image";

export default function MealSchedule({ propertyId }: { propertyId: string }) {
  const getMessMenu = useGetMess(propertyId || "");
  const { selectedDay: currentDay, messMenu, setMessMenu } = useMessStore();
  const currentDaySchedule = getMessMenu.data?.weeklyMenu?.[currentDay];

  useEffect(() => {
    if (getMessMenu.data?.weeklyMenu) {
      setMessMenu({
        ...messMenu,
        weeklyMenu: getMessMenu.data.weeklyMenu,
      });
    }
  }, [getMessMenu.data]);

  const getMealTypeIcon = (type: "veg" | "nonVeg") => {
    return type === "veg" ? (
      <Leaf className="h-4 w-4 text-green-600" />
    ) : (
      <Drumstick className="h-4 w-4 text-red-600" />
    );
  };

  const getMealTypeColor = (type: "veg" | "nonVeg") => {
    return type === "veg"
      ? "bg-green-50 border-green-200"
      : "bg-red-50 border-red-200";
  };

  if (getMessMenu.isLoading) {
    return (
      <div className="section-style grid gap-8  py-12 mt-8">

        <Skeleton className="h-12 w-full sm:w-1/2 mx-auto" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {
            new Array(3).fill(0).map((_, index) => (
              <Skeleton key={index} className="h-60 w-full" />
            ))
          }
        </div>
      </div>
    );
  }




  if (!getMessMenu.isLoading && !currentDaySchedule) {
    return (
      <div className="section-style flex flex-col items-center justify-center py-12 text-center mt-8 text-red-500">
        No Mess Menu Created Create a menu to view the schedule.
      </div>
    );
  }

  return (
    currentDaySchedule && (
      <div className="space-y-6 section-style ">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold  capitalize">
            Today&apos;s Menu - {currentDay}
          </h2>
          <p className="text-muted-foreground">Fresh meals prepared with care</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          {mealTypes.map((mealKey) => {
            const mealData = currentDaySchedule[mealKey];
            const mealLabel = mealKey.charAt(0).toUpperCase() + mealKey.slice(1);

            if (!mealData) return null;

            return (
              <Card key={mealKey} className="relative transition-all duration-200 hover:shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-semibold flex items-center gap-2">
                      <Utensils className="h-5 w-5 text-orange-500" />
                      <span>{mealLabel}</span>
                    </CardTitle>



                    {mealData.time && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">{mealData.time}</span>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="space-y-4">
                    {["veg", "nonVeg"].map((type) => {
                      const entry = mealData.options?.[type as "veg" | "nonVeg"];
                      if (!entry?.food) return <div key={type} className="flex flex-col border rounded-md  gap-2 text-sm text-muted-foreground mt-2 p-4">
                        <span className="font-medium text-sm capitalize">
                          {type === "veg" ? "Vegetarian" : "Non-Vegetarian"}
                        </span>
                        <Badge variant="full">Not Available</Badge>
                      </div>;

                      return (
                        <div key={type}>
                          <div className={`rounded-lg border p-3 space-y-4 ${getMealTypeColor(type as "veg" | "nonVeg")}`}>
                            <div className="flex items-center gap-2  text-neutral-900">
                              {getMealTypeIcon(type as "veg" | "nonVeg")}
                              <span className="font-medium text-sm capitalize">
                                {type === "veg" ? "Vegetarian" : "Non-Vegetarian"}
                              </span>
                            </div>

                            {entry.food ? (
                              <div className="text-base lg:text-lg font-medium text-black flex items-center gap-2">
                                <Image src={"/plate-icon.png"} width={20} height={20} alt="plate-icon" />  {entry.food}
                              </div>
                            ) : (
                              <div className="text-sm font-semibold text-gray-900 ">
                                <Utensils className="h-4 w-4" />
                              </div>
                            )}

                            {entry.preferences?.length > 0 && (
                              <div className="flex flex-wrap gap-2 items-center">
                                <span className="font-semibold text-gray-900 text-sm ">Preferences:</span>  {entry.preferences.slice(0, 3).map((pref, idx) => (
                                  <Badge key={idx} variant="outline" className="text-sm font-normal dark:invert">
                                    {pref}
                                  </Badge>
                                ))}


                                {
                                  entry.preferences.length > 3 && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Badge variant="outline" className="text-sm">
                                            +{entry.preferences.length - 3}
                                          </Badge>
                                        </TooltipTrigger>
                                        <TooltipContent className="w-72 max-h-72 ">
                                          {entry.preferences.slice(3).join(", ")}
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )
                                }
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {currentDaySchedule.notes && (
          <div className="mt-8 p-4 bg-accent rounded-lg">
            <h4 className="text-sm font-semibold text-muted-foreground mb-1">Notes</h4>
            <p className="text-sm text-muted-foreground">{currentDaySchedule.notes}</p>
          </div>
        )}

        <div className="mt-8 p-4 bg-accent rounded-lg">
          <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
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
    )
  );
}
