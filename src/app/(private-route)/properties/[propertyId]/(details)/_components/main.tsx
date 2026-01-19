"use client";
import { Button } from "@/components/ui/button";
import useGetProperty from "../../../../properties/_hooks/use-get-properties";
import { ArrowLeft, PlusCircle } from "lucide-react";
import Link from "next/link";
import Divider from "@/components/ui/divider";
import { Badge } from "@/components/ui/badge";
import AddFloorDialog from "./add-floor-dialog";
import Loader from "@/components/global/loader";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { BsThreeDotsVertical } from "react-icons/bs";
import { useState } from "react";
import EditFloorDialog from "./edit-room-dialog";
import ReactSelect from "@/components/ui/react-select";
import { toast } from "sonner";

export default function Main({ propertyId }: { propertyId: string }) {
  const [openPopoverFloorId, setOpenPopoverFloorId] = useState<string | null>(
    null
  );
  const { data, isLoading } = useGetProperty(propertyId);
  const router = useRouter();
  if (isLoading) return <Loader />;

  const properties = data?.properties || [];
  const property = properties.find((p) => p._id === propertyId);
  const allPropertiesFloors = data?.floors || {};
  const floors = allPropertiesFloors[propertyId as keyof typeof allPropertiesFloors] as TFloor[] || [];

  if (!property) {
    return (
      <div className="container py-16">
        <p className="text-center text-muted-foreground">
          Property not found.
        </p>
      </div>
    );
  }
  return (
    <main className=" container pb-16 pt-8">
      {/* Property Detail */}
      <div className="bg-background p-4 lg:p-8 rounded-lg grid lg:grid-cols-2 items-start">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size={"icon"} onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <div className="">
            <h2>{property.name}</h2>
            <p className="text-muted-foreground">{property.location}</p>
          </div>
        </div>

        <Badge className="ml-auto text-base" variant={"outline"}>
          {property.type}
        </Badge>

        <Divider />

        <div className="flex items-center mb-4">
          <div className="text-lg py-1">
            <span>Total Floors : </span>
            <span className="font-semibold">{property.totalFloors}</span>
          </div>
          <div className="ml-auto">
            <span className="text-muted-foreground text-xs">
              Select Floor :
            </span>
            <ReactSelect
              isClearable={false}
              options={floors.map((floor) => ({
                label: floor.floorName,
                value: floor._id,
              }))}
              className="w-32"
              onChange={(selected) => {
                if (selected && "value" in selected) {
                  toast.info(`Redirecting to ${selected.label}...`, {
                    duration: 500,
                  });
                  router.push(
                    `/properties/${propertyId}/floor/${selected.value}`
                  );
                }
              }}
            />
          </div>
        </div>

        <div className="ml-auto">
          <AddFloorDialog
            propertyId={propertyId}
            disabled={property.totalFloors === 10}
          >
            <Button
              disabled={property.totalFloors === 10}
              className=" text-base [&>svg]:size-5!"
            >
              <PlusCircle /> Add a floor
            </Button>
          </AddFloorDialog>
        </div>
      </div>

      {/* Floor Grid  */}

      <div className="mt-8 bg-background p-4 lg:p-8 rounded-lg">
        <h2>Floors</h2>

        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4  gap-8">
          {floors.map((floor) => (
            <div
              key={floor._id}
              className="relative hover:scale-105 border rounded-md p-4 shadow   duration-300 "
            >
              <Link href={`/properties/${propertyId}/floor/${floor._id}`}>
                <Image
                  src={"/placeholders/property.png"}
                  width={1000}
                  height={1000}
                  alt={String(floor._id)}
                  className="w-full h-36 object-cover rounded-md  border"
                />

                <div className="mt-4 space-y-2">
                  {[
                    { key: "Floor Name", value: floor.floorName },
                    { key: "Total Rooms", value: floor.totalRooms },
                    {
                      key: "Created On",
                      value: new Date(floor.createdAt).toDateString(),
                    },
                  ].map(({ key, value }) => (
                    <div
                      key={key}
                      className={` p-1 text-sm ${key === "Created On" ? "text-muted-foreground " : "border-b"}`}
                    >
                      <span>{key} :</span>{" "}
                      <span className="font-semibold">{value}</span>
                    </div>
                  ))}
                </div>
              </Link>
              <div className="absolute top-6 right-6 z-10">
                <Popover
                  open={openPopoverFloorId === floor._id}
                  onOpenChange={(open) => {
                    setOpenPopoverFloorId(open ? (floor._id ?? null) : null);
                  }}
                >
                  <PopoverTrigger asChild>
                    <Button>
                      <BsThreeDotsVertical />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-28 py-2 px-0">
                    <EditFloorDialog
                      propertyId={propertyId}
                      floorData={floor}
                      onClose={() => setOpenPopoverFloorId(null)}
                    >
                      <button className="w-full  cursor-pointer text-sm hover:bg-accent py-2 px-4 text-left border-b ">
                        Edit
                      </button>
                    </EditFloorDialog>

                    {/* <p className="cursor-pointer text-red-600 text-sm hover:bg-accent  border-b  py-2 px-4 text-left">
                      Delete
                    </p> */}
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
