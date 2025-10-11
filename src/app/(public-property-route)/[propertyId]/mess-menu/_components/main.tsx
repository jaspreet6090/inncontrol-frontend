"use client";
import { useState } from "react";
import useGetPublicMessMenu from "../_hooks/use-get-public-mess-menu";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Clock, Drumstick, Leaf, Utensils } from "lucide-react";
import { days, mealTypes } from "@/constants/mess-config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import ReactSelect from "@/components/ui/react-select";
import { Button } from "@/components/ui/button";
import Loader from "@/components/global/loader";
import NoData from "@/components/global/no-data";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

export default function Main({ propertyId }: { propertyId: string }) {
    const symbol = useUserCurrencySymbol()
    const [selectedDay, setSelectedDay] = useState<TDay>(format(new Date(), "EEEE").toLowerCase() as TDay);
    const { data, isLoading, error } = useGetPublicMessMenu(propertyId);


    const getMessMenu = data?.menu;
    const currentDaySchedule = getMessMenu?.weeklyMenu?.[selectedDay];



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
            : "bg-red-50 ed-200";
    };



    if (isLoading) return <Loader parentClassName="min-h-[calc(var(--screen-dvh)-var(--header-height))]" />


    if (error || !data || !getMessMenu) {
        return (
            <div className="section-style flex flex-col items-center justify-center py-12 text-center mt-8 container" >
                <h2></h2>
                <NoData description={"Mess Menu Not Found"} />
            </div>
        )
    }
    return (
        <main className="mx-auto max-w-7xl p-4 lg:p-8 mb-16 border rounded-2xl shadow ">
            <div className="text-center">
                <h2>{
                    data?.property.name
                } Mess Menu</h2>

            </div>


            <div className="my-4 border-t pt-4">
                <ReactSelect isClearable={false} isSearchable={false} onChange={(selectedValue) => selectedValue && 'value' in selectedValue && setSelectedDay(selectedValue.value as TDay)} className="md:hidden" options={days.map((day) => ({ label: day.charAt(0).toUpperCase() + day.slice(1), value: day }))} value={{ label: selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1), value: selectedDay }} />
                <div className=" flex-wrap justify-center hidden md:flex">
                    {days.map((day) => (
                        <Button
                            size={"lg"}
                            className="capitalize m-1"
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            variant={selectedDay === day ? "default" : "outline"}
                        >
                            {day}
                        </Button>
                    ))}
                </div>
            </div>

            {

                data && (
                    <div className="space-y-8">


                        {

                            currentDaySchedule && (
                                <div className="space-y-6 border-b py-4 ">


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

                        }
                        <div className="">
                            <h2>Pricing</h2>
                            {/* Pricing */}
                            <table className="w-full mt-2 text-left  rounded-md overflow-hidden">
                                <thead className="">
                                    <tr>
                                        <th className="px-4 py-2 ">Type</th>
                                        <th className="px-4 py-2 ">Monthly</th>
                                        <th className="px-4 py-2">Yearly</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(getMessMenu?.pricing ?? {}).map(([key, value]) => (
                                        <tr key={key} className="">
                                            <td className="px-4 py-2 capitalize font-medium ">{key}</td>
                                            <td className="px-4 py-2 ">
                                                {symbol}{value?.monthly ?? 0}
                                            </td>
                                            <td className="px-4 py-2">
                                                {symbol}{value?.yearly ?? 0}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                        </div>

                    </div>
                )
            }






        </main>
    );
}