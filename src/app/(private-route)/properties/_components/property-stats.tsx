"use client";

import Loader from "@/components/global/loader";
import useGetPropertyOccupancy from "../_hooks/use-get-property-occupancy";
import { notFound } from "next/navigation";
import AnimatedCounter from "@/components/global/animated-counter";
import OccupancyRoomTable from "./room-occupancy-table";
import OccupancyPieChart from "./occupany-pie-chart";
import AnimationLoader from "@/components/global/animation-loader";

export default function PropertyStats() {
  const { data, isLoading } = useGetPropertyOccupancy();

  if (isLoading) return <Loader />;

  if (!isLoading &&  !data) return <AnimationLoader/>;

  return data && (
    <>
      <div className="mt-4 bg-background shadow border p-4 lg:p-8 rounded-lg">
        <h2>Property Stats</h2>
        <div className="grid lg:grid-cols-2 gap-8 mt-6 ">
          <div className="px-4 grid sm:grid-cols-2  items-center  gap-6 border rounded-lg">
            {[
              { key: "Total Rooms", value: data.totalRooms },
              { key: "Total Beds", value: data.totalBeds },
              { key: "Occupied Beds", value: data.occupiedBeds },
              { key: "Vacant Beds", value: data.availableBeds },
            ].map(({ key, value }) => (
              <div
                key={key}
                className="border rounded-md p-4 bg-background shadow hover:scale-105 duration-300 flex flex-col gap-4 items-center"
              >
                <AnimatedCounter
                  value={value}
                  className="text-3xl lg:text-5xl  font-extrabold text-blue-500"
                />

                <span className="font-semibold text-lg lg:text-xl">{key}</span>
              </div>
            ))}
          </div>

          <OccupancyPieChart
            OccupiedBeds={data.occupiedBeds}
            TotalBeds={data.totalBeds}
          />
        </div>
      </div>

      <div className="mt-4  bg-background shadow border p-4 lg:p-8 rounded-lg">
        <OccupancyRoomTable propertyId={data.propertyId} />
      </div>
    </>
  );
}
