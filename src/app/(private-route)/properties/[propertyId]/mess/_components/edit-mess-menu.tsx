"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMessStore } from "../_hooks/use-mess-store";
import { LeafIcon, DrumstickIcon, X, RefreshCcw } from "lucide-react";
import { getDefaultDailyMeal, mealTypes } from "@/constants/mess-config";
import useSetMessMenu from "../_hooks/use-set-mess-menu";
import { Button } from "@/components/ui/button";



export default function EditMessMenu({ propertyId }: { propertyId?: string }) {
  const { selectedDay, messMenu, setMessMenu, setIsEditing } = useMessStore();
  const setMessMenuMn = useSetMessMenu();


  const handleChange = (
    meal: keyof TDailyMeal,
    type: "veg" | "nonVeg",
    field: "food" | "preferences",
    value: string
  ) => {
    const currentDayData: TDailyMeal = messMenu.weeklyMenu?.[selectedDay] ?? getDefaultDailyMeal();


    const currentMeal = currentDayData[meal] as TMealDetailSchema;

    const updatedMeal: TMealDetailSchema = {
      ...currentMeal,
      options: {
        ...currentMeal.options,
        [type]: {
          ...currentMeal.options?.[type],
          [field]:
            field === "preferences"
              ? value.split(",").map((p) => p.trim())
              : value,
        },
      },
    };

    setMessMenu({
      ...messMenu,
      propertyId: propertyId || "",
      weeklyMenu: {
        ...messMenu.weeklyMenu,
        [selectedDay]: {
          ...currentDayData,
          [meal]: updatedMeal,
        },
      },
    });
  };


  const handleNoteChange = (value: string) => {
    const currentDayData = messMenu.weeklyMenu?.[selectedDay] ?? {
      breakfast: { time: "", options: {} },
      lunch: { time: "", options: {} },
      dinner: { time: "", options: {} },
      notes: "",
    };

    setMessMenu({
      ...messMenu,
      propertyId: propertyId || "",
      weeklyMenu: {
        ...messMenu.weeklyMenu,
        [selectedDay]: {
          ...currentDayData,
          notes: value,
        },
      },
    });
  };

  const handleTimeChange = (meal: keyof TDailyMeal, value: string) => {
    const currentDayData: TDailyMeal = messMenu.weeklyMenu?.[selectedDay] ?? getDefaultDailyMeal();

    const currentMeal = currentDayData[meal] as TMealDetailSchema;

    const updatedMeal: TMealDetailSchema = {
      ...currentMeal,
      time: value,
    };

    setMessMenu({
      ...messMenu,
      propertyId: propertyId || "",
      weeklyMenu: {
        ...messMenu.weeklyMenu,
        [selectedDay]: {
          ...currentDayData,
          [meal]: updatedMeal,
        },
      },
    });
  };


  const dayData = messMenu.weeklyMenu?.[selectedDay];

  return (
    <section className="section-style space-y-8">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 >
          Edit <span className="capitalize">{selectedDay}</span> Menu
        </h2>

        <div className="flex items-center gap-2 ml-auto">
          <Button disabled={setMessMenuMn.isPending} onClick={() => setIsEditing(false)} variant={"destructive"}><X /> Cancel</Button>
          <Button disabled={setMessMenuMn.isPending} onClick={() => setMessMenuMn.mutate({ ...messMenu, propertyId: propertyId ?? "" })}> <RefreshCcw className={setMessMenuMn.isPending ? "animate-spin" : ""} />{setMessMenuMn.isPending ? "Updating..." : "Update Menu"}</Button>
        </div>
      </div>

      {mealTypes.map((meal) => (
        <div key={meal} className="space-y-4 border p-4 rounded-md grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="col-span-full flex items-center justify-between ">
            <h3 className=" capitalize ">{meal}</h3>

            <div className="flex items-center gap-2">
              <Label htmlFor={`${meal}-time`} className="flex items-center gap-2">
                <span className="text-muted-foreground ">Timings</span>
              </Label>
              <Input
                disabled={setMessMenuMn.isPending}
                id={`${meal}-time`}
                value={dayData?.[meal]?.time || ""}
                placeholder="Enter time"
                type="time"
                onChange={(e) => handleTimeChange(meal, e.target.value)} // ✅ correct
              />

            </div>
          </div>

          {/* Veg */}
          <div className="space-y-4">
            <Label htmlFor={`${meal}-veg-food`} className="flex items-center gap-2">
              <LeafIcon className="text-green-600" /> Veg Food
            </Label>
            <Input disabled={setMessMenuMn.isPending}
              id={`${meal}-veg-food`}
              value={dayData?.[meal]?.options?.veg?.food || ""}
              placeholder="Enter veg food"
              onChange={(e) =>
                handleChange(meal, "veg", "food", e.target.value)
              }

            />
            <Input disabled={setMessMenuMn.isPending}
              value={dayData?.[meal]?.options?.veg?.preferences?.join(", ") || ""}
              placeholder="Preferences (comma separated)"
              onChange={(e) =>
                handleChange(meal, "veg", "preferences", e.target.value)
              }

            />
          </div>

          {/* Non-Veg */}
          <div className="space-y-4">
            <Label htmlFor={`${meal}-nonveg-food`} className="flex items-center gap-2">
              <DrumstickIcon className="text-red-600" /> Non-Veg Food
            </Label>
            <Input disabled={setMessMenuMn.isPending}
              id={`${meal}-nonveg-food`}
              value={dayData?.[meal]?.options?.nonVeg?.food || ""}
              placeholder="Enter non-veg food"
              onChange={(e) =>
                handleChange(meal, "nonVeg", "food", e.target.value)
              }
              className="mt-1"
            />
            <Input disabled={setMessMenuMn.isPending}
              value={dayData?.[meal]?.options?.nonVeg?.preferences?.join(", ") || ""}
              placeholder="Preferences (comma separated)"
              onChange={(e) =>
                handleChange(meal, "nonVeg", "preferences", e.target.value)
              }
              className="mt-2"
            />
          </div>
        </div>
      ))}

      {/* Notes */}
      <div>
        <Label htmlFor="notes" className="text-lg font-medium">
          Notes
        </Label>
        <Textarea
          id="notes"
          value={dayData?.notes || ""}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="Any additional notes..."
          className="mt-2"
        />
      </div>

      <div className="flex items-center gap-2 justify-end">
          <Button disabled={setMessMenuMn.isPending} onClick={() => setIsEditing(false)} variant={"destructive"}><X /> Cancel</Button>
          <Button disabled={setMessMenuMn.isPending} onClick={() => setMessMenuMn.mutate({ ...messMenu, propertyId: propertyId ?? "" })}> <RefreshCcw className={setMessMenuMn.isPending ? "animate-spin" : ""} />{setMessMenuMn.isPending ? "Updating..." : "Update Menu"}</Button>
        </div>
    </section>
  );
}
