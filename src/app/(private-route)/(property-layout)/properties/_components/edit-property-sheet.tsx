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
import { propertyType } from "@/constants/config";
import RequiredStar from "@/components/ui/required-star";
import { Textarea } from "@/components/ui/textarea";
import useEditProperty from "../_hooks/use-edit-property";
import { ScrollArea } from "@radix-ui/react-scroll-area";

export default function EditPropertySheet({
  children,
  property,
  onClose,
}: {
  children: React.ReactNode;
  onClose?: () => void;
  property: TProperty;
}) {
  const [open, setOpen] = useState(false);
  const store = usePropertyStore();
  const editProperty = useEditProperty(setOpen);

  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        store.setProperty(property);
        if (!e) {
          onClose?.();
        }
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4 lg:p-8">
        <SheetTitle asChild>
          <h2>Edit Property</h2>
        </SheetTitle>
        <form
          className=" mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              !store.property.name ||
              !store.property.type ||
              !store.property.totalFloors
            )
              return;

            if (editProperty.isPending) return;
            editProperty.mutate();
          }}
        >
          <ScrollArea className="h-[calc(100vh-200px)] overflow-y-auto pb-12 px-1 flex flex-col gap-6">
            <div className="">
              <Label className=" mb-1.5" htmlFor="maintenance">
                Under Maintaince <RequiredStar />
              </Label>
              <Select
                value={store.property.maintenance?.isOngoing ? "Yes" : "No"}
                onValueChange={(e) =>
                  store.setProperty({
                    ...store.property,
                    maintenance: {
                      ...store.property.maintenance,
                      isOngoing: e === "Yes" ? true : false,
                    },
                  })
                }
              >
                <SelectTrigger id="maintenance" className="w-full">
                  <SelectValue placeholder="Select Maintenance Status" />
                </SelectTrigger>
                <SelectContent>
                  <div className="grid ">
                    {["Yes", "No"].map((item) => (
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

            {store.property.maintenance?.isOngoing ? (
              <div>
                <Label htmlFor="maintenance-description" className=" mb-1.5">
                  Maintaince Description
                </Label>
                <Textarea
                  rows={2}
                  className="resize-none"
                  id="maintenance-description"
                  placeholder="Enter Maintaince Description"
                  value={store.property.maintenance?.description ?? ""}
                  onChange={(e) =>
                    store.setProperty({
                      ...store.property,
                      maintenance: {
                        ...store.property.maintenance,
                        isOngoing: true,
                        description: e.target.value,
                      },
                    })
                  }
                />
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="name" className=" mb-1.5">
                    Property Name <RequiredStar />
                  </Label>
                  <Input
                    required
                    id="name"
                    placeholder="Enter Property Name"
                    value={store.property.name ?? ""}
                    onChange={(e) =>
                      store.setProperty({
                        ...store.property,
                        name: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="">
                  <Label htmlFor="email" className=" mb-1.5">
                    Email <RequiredStar />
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
                <div>
                  <Label htmlFor="description" className=" mb-1.5">
                    Description
                  </Label>
                  <Textarea
                    rows={2}
                    className="resize-none"
                    id="description"
                    placeholder="Enter  Description"
                    value={store.property.description ?? ""}
                    onChange={(e) =>
                      store.setProperty({
                        ...store.property,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="">
                  <Label className=" mb-1.5" htmlFor="type">
                    Property Type <RequiredStar />
                  </Label>
                  <Select
                    value={store.property.type}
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
                {/* <div className="">
                <Label className=" mb-1.5" htmlFor="totalFloors">
                  Total No. of Floors <RequiredStar />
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
              </div> */}
                <div>
                  <Label htmlFor="location" className=" mb-1.5">
                    Property Location <RequiredStar />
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
                <div>
                  <Label htmlFor="address" className=" mb-1.5">
                    Property Address
                  </Label>
                  <Input
                    id="address"
                    placeholder="Enter Property Address"
                    value={store.property.address ?? ""}
                    onChange={(e) =>
                      store.setProperty({
                        ...store.property,
                        address: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="city" className=" mb-1.5">
                    City
                  </Label>
                  <Input
                    id="city"
                    placeholder="Enter City"
                    value={store.property.city ?? ""}
                    onChange={(e) =>
                      store.setProperty({
                        ...store.property,
                        city: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="pincode" className=" mb-1.5">
                    Pincode
                  </Label>
                  <Input
                    id="pincode"
                    placeholder="Enter Pincode"
                    value={store.property.pincode ?? ""}
                    onChange={(e) =>
                      store.setProperty({
                        ...store.property,
                        pincode: e.target.value,
                      })
                    }
                  />
                </div>
              </>
            )}
          </ScrollArea>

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
              disabled={editProperty.isPending}
            >
              {editProperty.isPending ? "Updating..." : "Update Property"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
