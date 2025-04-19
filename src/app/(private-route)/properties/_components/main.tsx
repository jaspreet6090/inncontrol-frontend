"use client";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { AddPropertySheet } from "./add-property-sheet";
import { LucidePlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import useGetProperty from "../_hooks/use-get-property";
import AnimationLoader from "@/components/global/animation-loader";
import Image from "next/image";

export default function Main() {
  const currentUser = useGetCurrentUser();
  const response = useGetProperty(currentUser.data?.propertyId || "");
  const property = response.data?.property;

  return (
    <main className=" container pb-16 pt-8">
      <div className="bg-background shadow border p-4 rounded-lg">
        <h2>Properties</h2>

        <div className="mt-4 ">
          {currentUser.data?.propertyId ? (
            <div className="flex justify-between  items-center gap-4 border px-4  py-2  rounded-lg">
              <p className=" font-semibold">
                You have added a property, View it now
              </p>
              <Button asChild>
                <Link
                  href={`/properties/${currentUser.data?.propertyId}`}
                  className="block"
                >
                  View Property
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex justify-between items-center gap-4 border px-4  py-2  rounded-lg">
              <p className=" font-semibold">
                You have not added any properties, Add one now
              </p>
              <AddPropertySheet>
                <Button>
                  <LucidePlusCircle />
                  Add Property
                </Button>
              </AddPropertySheet>
            </div>
          )}
        </div>
      </div>

      {currentUser.data?.propertyId ? (
        // Properties
        <div className="mt-8 bg-background shadow border p-4 rounded-lg">
          <h2>Total Properties : 1</h2>
          <div className=" mt-4 grid lg:grid-cols-2">
            {/* Single Property */}
            <div className="border rounded-lg ">
              <Image
                src={"/placeholders/property.png"}
                width={300}
                height={300}
                alt="placeholder"
                className="object-cover w-full max-h-64 rounded-t-lg"
              />
              <div className="p-4 grid grid-cols-2 gap-2">
                {[
                  { key: "Name", value: property?.name },
                  { key: "Location", value: property?.location },
                  { key: "Total Floors", value: property?.totalFloors },
                  { key: "Type", value: property?.type },
                  
                ].map((item, i) => (
                  <div key={i} className="border rounded flex gap-4 items-center p-2">
                    <span>{item.key} :</span> <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
                
                <div  className="border rounded flex gap-4 items-center p-2">
                    <span>Status :</span> <span className={`px-2 py-1 font-semibold text-sm rounded  ${property?.status === "active" ? "text-green-600 bg-green-200" : property?.status === "pending" ? "text-amber-600 bg-amber-200" :
                        property?.status === "suspended" ? "text-rose-600 bg-rose-200" : "text-red-600 bg-red-200"}`}>{property?.status.charAt(0).toUpperCase() + property?.status.slice(1)}</span>
                  </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // No Properties Animation
        <div className="bg-background shadow border rounded-lg mt-8  p-4 lg:p-8 ">
          <AnimationLoader className="h-96 " />

          <div className="flex flex-col items-center">
            <p className="text-xl lg:text-2xl font-semibold">
              You have not added any properties
            </p>
            <AddPropertySheet>
              <Button size={"lg"} className="mt-4 h-12 text-lg [&>svg]:size-6!">
                {" "}
                <LucidePlusCircle /> Add Property
              </Button>
            </AddPropertySheet>
          </div>
        </div>
      )}
    </main>
  );
}
