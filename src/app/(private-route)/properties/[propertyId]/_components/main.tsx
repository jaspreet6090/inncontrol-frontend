"use client";
import { Button } from "@/components/ui/button";
import useGetProperty from "../../_hooks/use-get-property";
import { ArrowLeft, Dot, PlusCircle } from "lucide-react";
import Link from "next/link";
import Divider from "@/components/ui/divider";
import { Badge } from "@/components/ui/badge";
import AddFloorDialog from "./add-floor-dialog";
import Loader from "@/components/global/loader";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Main({ propertyId }: { propertyId: string }) {
  const { data, isLoading } = useGetProperty(propertyId);
  const router = useRouter();
  if (isLoading) return <Loader />;

  return (
    <main className=" container pb-16 pt-8">
      {/* Property Detail */}
      <div className="bg-background p-4 lg:p-8 rounded-lg grid lg:grid-cols-2 items-start">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size={"icon"} onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <div className="">
            <h2>{data?.property.name}</h2>
            <p className="text-muted-foreground">{data?.property.location}</p>
          </div>
          <Dot />
          <Badge variant={"outline"}>{data?.property.type}</Badge>
        </div>

        <Badge
          className={`ml-auto px-4 py-1 w-fit font-semibold rounded text-sm ${
            data?.property.status === "active"
              ? "text-green-600 bg-green-200"
              : data?.property.status === "pending"
                ? "text-amber-600 bg-amber-200"
                : data?.property.status === "suspended"
                  ? "text-rose-600 bg-rose-200"
                  : "text-red-600 bg-red-200"
          }`}
        >
          <span>
            {data?.property.status.charAt(0).toUpperCase() +
              data?.property.status.slice(1)}
          </span>
        </Badge>

        <Divider />

        <div className="text-lg py-1">
          <span>Total Floors : </span>
          <span className="font-semibold">{data?.property.totalFloors}</span>
        </div>

        <div className="ml-auto">
          <AddFloorDialog
            propertId={propertyId}
            disabled={data?.property.totalFloors === 10}
          >
            <Button
              disabled={data?.property.totalFloors === 10}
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
          {data?.floors.map((floor) => (
            <Link
              key={floor._id}
              href={`/properties/${propertyId}/floor/${floor._id}`}
              className="block border rounded-md p-4 shadow hover:scale-105  duration-300"
            >
              <Image
                src={"/placeholders/property.png"}
                width={1000}
                height={1000}
                alt={String(floor._id)}
                className="w-full h-36 object-cover rounded-md  border"
              />

              <div className="mt-4 space-y-2">
                {[
                  { key: "Floor Number", value: floor.floorNumber },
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
          ))}
        </div>
      </div>
    </main>
  );
}
