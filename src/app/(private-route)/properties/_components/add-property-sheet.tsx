"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetTrigger,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { useState } from "react";
import { usePropertyStore } from "../_hooks/use-property-store";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { floorOptions, propertyType } from "@/constants/config";
import useAddProperty from "../_hooks/use-add-property";
import RequiredStar from "@/components/ui/required-star";

export function AddPropertySheet({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const store = usePropertyStore();
  const addProperty = useAddProperty(setOpen);

  console.log(store.property);
  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        store.setProperty({ } as TProperty);
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4 lg:p-8">
        <SheetTitle asChild>
          <h2>Add Property</h2>
        </SheetTitle>
        <form
          className="flex flex-col gap-6 mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              !store.property.name ||
              !store.property.type ||
              !store.property.totalFloors
            )
              return;

            if (addProperty.isPending) return;
            addProperty.mutate();
          }}
        >
          <div>
            <Label htmlFor="name" className=" mb-1.5">
              Property Name <RequiredStar/>
            </Label>
            <Input
              required
              id="name"
              placeholder="Enter Property Name"
              value={store.property.name ?? ""}
              onChange={(e) =>
                store.setProperty({ ...store.property, name: e.target.value })
              }
            />
          </div>
          <div className="">
            <Label htmlFor="email" className=" mb-1.5">
              Email <RequiredStar/>
            </Label>
            <Input
              required
              type="email"
              id="email"
              placeholder="Enter Email"
              value={store.property.email ?? ""}
              onChange={(e) =>
                store.setProperty({ ...store.property, email: e.target.value })
              }
            />
          </div>
          <div className="">
            <Label className=" mb-1.5" htmlFor="type">
              Property Type <RequiredStar/>
            </Label>
            <Select
              onValueChange={(e) =>
                store.setProperty({ ...store.property, type: e })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Property Type" />
              </SelectTrigger>
              <SelectContent>
                <div className="grid ">
                  {propertyType.map((item) => (
                    <SelectItem
                      className="hover:bg-muted"
                      key={item}
                      value={item}
                    >
                      {item}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>
          <div className="">
            <Label className=" mb-1.5" htmlFor="totalFloors">
              Total No. of Floors <RequiredStar/>
            </Label>
            <Select
              onValueChange={(e) =>
                store.setProperty({
                  ...store.property,
                  totalFloors: parseInt(e),
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Total No. of Floors" />
              </SelectTrigger>
              <SelectContent>
                <div className="grid">
                  {floorOptions.map((item) => (
                    <SelectItem
                      className="hover:bg-muted"
                      key={item}
                      value={String(item)}
                    >
                      {item}
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="location" className=" mb-1.5">
              Property Location <RequiredStar/>
            </Label>
            <Input
              id="location"
              placeholder="Enter Property Location"
              value={store.property.location ?? ""}
              onChange={(e) =>
                store.setProperty({
                  ...store.property,
                  location: e.target.value,
                })
              }
            />
          </div>

          <div className="grid grid-cols-2  gap-4  border-t pt-4">
            <SheetClose asChild>
              <Button size={"lg"} variant="outline" className="w-full">
                Cancel
              </Button>
            </SheetClose>

            <Button
              size={"lg"}
              type="submit"
              className="w-full"
              disabled={
                !store.property.name ||
                !store.property.type ||
                !store.property.totalFloors ||
                !store.property.location ||
                addProperty.isPending
              }
            >
              Save
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
