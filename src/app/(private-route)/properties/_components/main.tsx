"use client";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { AddPropertySheet } from "./add-property-sheet";
import { LucidePlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import useGetProperty from "../_hooks/use-get-property";
import AnimationLoader from "@/components/global/animation-loader";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Loader from "@/components/global/loader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PropertyStats from "./property-stats";

export default function Main() {
  const currentUser = useGetCurrentUser();
  const { data, isLoading } = useGetProperty(
    currentUser.data?.propertyId || ""
  );

  if (isLoading) return <Loader />;

  const property = data?.property;

  return (
    <main className=" container pb-16 pt-8">
      <div className="bg-background shadow border p-4 lg:p-8 rounded-lg">
        <h2>Properties</h2>

        <div className="mt-4 ">
          {currentUser.data?.propertyId ? (
            <div className="flex flex-wrap justify-between  items-center gap-4 border px-4  py-2  rounded-lg">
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
            <div className="flex flex-wrap justify-between items-center gap-4 border px-4  py-2  rounded-lg">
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

      <Tabs defaultValue="property" className="mt-8">
        <TabsList className="h-16 p-2 border bg-background w-full md:w-[40%] space-x-4">
          <TabsTrigger value="property"  className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background ">All Properties</TabsTrigger>
          <TabsTrigger value="stats"  className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background">Stats</TabsTrigger>
        </TabsList>
        <TabsContent value="stats">
         <PropertyStats/>
        </TabsContent>
        <TabsContent value="property" className="">
          {currentUser.data?.propertyId ? (
            // Properties
            <div className="mt-4 bg-background shadow border p-4 lg:p-8 rounded-lg">
              <h2>Total Properties : 1</h2>
              <div className=" my-4 grid lg:grid-cols-2">
                {/* Single Property */}
                <Link
                  href={`/properties/${property?._id}`}
                  className="border rounded-lg hover:scale-105 duration-300 p-4 "
                >
                  <Image
                    src={"/placeholders/property.png"}
                    width={1000}
                    height={1000}
                    alt="placeholder"
                    className="object-cover w-full h-64 rounded-lg border"
                  />
                  <div className="mt-4 grid sm:grid-cols-2 gap-2 ">
                    {[
                      { key: "Name", value: property?.name },
                      { key: "Location", value: property?.location },
                      { key: "Total Floors", value: property?.totalFloors },
                      { key: "Type", value: property?.type },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="border rounded flex gap-4 items-center p-2"
                      >
                        <span>{item.key} :</span>{" "}
                        <span className="font-semibold">{item.value}</span>
                      </div>
                    ))}

                    <div className="border rounded flex gap-4 items-center p-2">
                      <span>Status :</span>{" "}
                      <Badge
                        className={`px-2 py-1 font-semibold text-sm rounded  ${
                          property?.status === "active"
                            ? "text-green-600 bg-green-100"
                            : property?.status === "pending"
                              ? "text-amber-600 bg-amber-100"
                              : property?.status === "suspended"
                                ? "text-rose-600 bg-rose-200"
                                : "text-red-600 bg-red-200"
                        }`}
                      >
                        <span>
                          {" "}
                          {property?.status[0].toUpperCase() +
                            property?.status.slice(1)}
                        </span>
                      </Badge>
                    </div>
                  </div>
                </Link>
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
                  <Button
                    size={"lg"}
                    className="mt-4 h-12 text-lg [&>svg]:size-6!"
                  >
                    {" "}
                    <LucidePlusCircle /> Add Property
                  </Button>
                </AddPropertySheet>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
}
