"use client";

import AnimationLoader from "@/components/global/animation-loader";
import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { LucidePlusCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { BsFillHouseHeartFill } from "react-icons/bs";
import { AddPropertySheet } from "../../(property-layout)/properties/_components/add-property-sheet";
import Loader from "@/components/global/loader";
import useGetDashboardMetrics from "../_hooks/use-get-dashboard";
import { dashboardMetricsIcon } from "@/constants/config";
import OccupancyPieChart from "../../(property-layout)/properties/property-stats/_components/occupany-pie-chart";
import BarGraph from "./bar-graph";
import formatCurrency from "@/helpers/currency-formatter";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

const gradientColors = [
  "linear-gradient(to bottom right, #ffffff, #FFE4E1)", // Misty Rose
  "linear-gradient(to bottom right, #ffffff, #FFF5E6)", // Light Peach
  "linear-gradient(to bottom right, #ffffff, #E6F7FF)", // Sky Blue
  "linear-gradient(to bottom right, #ffffff, #E6FFE6)", // Mint
  "linear-gradient(to bottom right, #ffffff, #FFFACD)", // Lemon Chiffon
  "linear-gradient(to bottom right, #ffffff, #F0E6FF)", // Lavender
  "linear-gradient(to bottom right, #ffffff, #F5F5DC)", // Beige
  "linear-gradient(to bottom right, #ffffff, #FFE6F0)", // Soft Rose
  "linear-gradient(to bottom right, #ffffff, #E6FFF5)", // Aqua Mint
  "linear-gradient(to bottom right, #ffffff, #FFF0F5)", // Lavender Blush
  "linear-gradient(to bottom right, #ffffff, #FAFAD2)", // Golden Yellow
  "linear-gradient(to bottom right, #ffffff, #FDF5E6)"  // Old Lace
];


export default function Main() {
  const currentUser = useGetCurrentUser();
  const symbol = useUserCurrencySymbol()
  const { data: dashbaoardMetrics, isLoading } = useGetDashboardMetrics(
    currentUser.data?.propertyId || ""
  );

  let flatIndex = 0;

  if ((currentUser.isLoading, isLoading)) return <Loader />;

  return (
    <main className=" container pb-16 pt-8">
      {/* User Detail Banner */}
      <div className="bg-background border shadow  rounded-lg grid lg:grid-cols-2 ">
        <div className="p-4 lg:p-8 flex flex-col justify-between">
          <div className="flex justify-center lg:justify-start   items-center gap-4">
            <Image
              src={currentUser.data?.profileImgUrl || "/avatar.png"}
              width={1000}
              height={1000}
              priority
              alt="avatar"
              className="size-24 sm:size-36 rounded-full object-cover border"
            />

            <div className="flex flex-col gap-2">
              <h2>Hello, {currentUser.data?.name}</h2>
              <div className="sm:text-lg flex flex-wrap items-center gap-2">
                Welcome back to{" "}
                <span className="flex items-center gap-2 font-semibold">
                  Inncontrol <BsFillHouseHeartFill />
                </span>{" "}
              </div>
            </div>
          </div>

          <div className="mt-4 mx-auto xl:mx-0">
            {currentUser.data?.propertyId ? (
              <div className="flex flex-wrap items-center gap-4 border px-4  py-2 w-fit rounded-lg">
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
              <div className="flex flex-wrap items-center gap-4 border px-4  py-2 w-fit rounded-lg">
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

        <div className="max-h-64 hidden lg:block">
          <Image
            src={"/buildings.png"}
            width={500}
            height={500}
            alt="Buildings Image"
            className="w-full h-full dark:invert "
            quality={100}
          />
        </div>
      </div>
      {/* End - User Detail Banner  */}

      {/* Check for propeties if there are no properties show a create now with lottie animation else jo anallysis */}
      {!currentUser.data?.propertyId ? (
        <div className="bg-background shadow border rounded-lg mt-8  p-4 lg:p-8 ">
          <AnimationLoader className="h-96 " />

          <div className="flex flex-col items-center">
            <p className="text-xl lg:text-2xl text-center  font-semibold">
              You have not added any properties
            </p>
            <AddPropertySheet>
              <Button size={"lg"} className="mt-4  [&>svg]:size-6!">
                {" "}
                <LucidePlusCircle /> Add Property
              </Button>
            </AddPropertySheet>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-background shadow border rounded-lg mt-8  p-4 lg:p-8 ">
            <h2>Dashboard</h2>

            <div className="mt-6 space-y-6">
              {dashbaoardMetrics?.metrics.map((category, outerIndex) => (
                <section key={category.title}>
                  <h3 className="text-xl font-semibold flex items-center">
                    {category.title}
                  </h3>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4  gap-8">
                    {category.items.map((item, index) => {
                      flatIndex++;
                      if (item.title === "Breakeven") return null;
                      return (
                        <div
                          style={{
                            background: gradientColors[index],
                          }}
                          className={`border relative text-black  min-h-38 rounded-lg p-4 bg-background flex flex-col items-center justify-center gap-3 ${item.title === "Income" ? (item.value.toString().includes("-") ? "text-red-600" : "text-green-600") : ""}`}
                          key={index}
                        >
                          <p className="text-2xl lg:text-3xl font-bold">
                            {outerIndex !== 2 && symbol}{" "}
                            {outerIndex !== 2
                              ? formatCurrency(item.value)
                              : item.value}{" "}
                            {item.title === "Occupancy Rate" && "%"}
                          </p>
                          <div className={`flex items-center gap-2  `}>
                            <span className="text-3xl absolute top-4 left-4">
                              {" "}
                              {
                                dashboardMetricsIcon[
                                String(
                                  flatIndex
                                ) as keyof typeof dashboardMetricsIcon
                                ]
                              }
                            </span>
                            <p className=" font-medium text-center">
                              {item.title}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>

          <div className="mt-8 bg-background shadow border rounded-lg p-4 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <BarGraph data={dashbaoardMetrics?.last6MonthsCollection || []} />
              <OccupancyPieChart
                OccupiedBeds={
                  dashbaoardMetrics?.metrics[2].items[2].value as number
                }
                TotalBeds={
                  dashbaoardMetrics?.metrics[2].items[0].value as number
                }
              />
            </div>
          </div>
        </>
      )}
    </main>
  );
}
