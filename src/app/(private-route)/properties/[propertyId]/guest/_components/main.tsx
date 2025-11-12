"use client";
import Loader from "@/components/global/loader";
import useGetGuestStats from "../_hooks/use-get-guest-stats";
import AllGuest from "./all-guest";
import GuestTable from "./guest-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FaRegUser, FaUser, FaUsers } from "react-icons/fa6";
import AdvanceBookings from "./advance-bookings";
import { useState } from "react";
import ReactSelect from "@/components/ui/react-select";

export default function Main() {
  const { data: guestStats, isLoading } = useGetGuestStats();
  const [tab, setTab] = useState("Guest Table");
  return (
    <main className="container pb-16 pt-8  grid grid-cols-1 gap-8">
      <div className="section-style">
        <h2>Guest</h2>

        {isLoading && <Loader />}
        {guestStats ? (
          <div className="grid sm:grid-cols-2 mt-4  lg:grid-cols-4 gap-8">
            {Object.entries(guestStats.data).map((stat, index) => (
              <div
                className="p-4 border rounded-lg flex flex-col gap-2"
                key={index}
              >
                <p className="flex items-center gap-2">
                  <span className="font-bold text-lg sm:text-2xl lg:text-4xl ">
                    {" "}
                    {stat[1]}{" "}
                  </span>
                  <span className="font-bold text-lg sm:text-2xl  ">
                    {" "}
                    {stat[0] === "totalTenants" ? (
                      <FaUsers />
                    ) : stat[0] === "activeTenants" ? (
                      <FaUser />
                    ) : (
                      <FaRegUser />
                    )}
                  </span>
                </p>
                <p className="font-semibold">
                  {stat[0] === "totalTenants"
                    ? "Total Guests"
                    : stat[0] === "activeTenants"
                      ? "Active Guests"
                      : "Past Guests"}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <Tabs defaultValue="Guest-Table" className="mt-8" onValueChange={setTab} value={tab}>
        <TabsList className="h-16 p-2 border bg-background space-x-4 hidden sm:block">
          <TabsTrigger
            value="Guest Table"
            className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background "
          >
            Active Guests
          </TabsTrigger>
          <TabsTrigger
            value="All Guests"
            className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background"
          >
            All Guests
          </TabsTrigger>
          <TabsTrigger
            value="Advance Bookings"
            className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background"
          >
            Advance Bookings
          </TabsTrigger>
        </TabsList>

        <ReactSelect value={{ value: tab, label: tab }} name="tab" options={[
          { value: "Guest Table", label: "Active Guests" },
          { value: "All Guests", label: "All Guests" },
          { value: "Advance Bookings", label: "Advance Bookings" },
        ]} onChange={(selectedValue) => {
          if (selectedValue && 'value' in selectedValue) {
            setTab(selectedValue.value);
          }
        }}
        isClearable={false}
        isSearchable
        className="sm:hidden " />

        <TabsContent value="Guest Table" className="mt-4">
          <GuestTable />
        </TabsContent>
        <TabsContent value="All Guests" className="mt-4">
          <AllGuest />
        </TabsContent>
        <TabsContent value="Advance Bookings" className="mt-4">
          <AdvanceBookings />
        </TabsContent>
      </Tabs>
    </main>
  );
}
