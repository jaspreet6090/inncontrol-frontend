"use client";

import { useMemo, useState, useCallback } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Loader from "@/components/global/loader";
import useGetRoomwiseOccupancy, {
  TRoomOccupancy,
} from "../_hooks/use-get-roomwise-occupancy";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { MdBed } from "react-icons/md";
import ReactTable from "@/components/react-table/table";
import { LayoutGrid, List, Plus } from "lucide-react";
import AssignTenantsSheet from "@/app/(private-route)/properties/[propertyId]/(details)/floor/[floorId]/room/[roomId]/_components/assign-tenants-sheet";
import GetUserSelectedCurrency from "@/helpers/get-user-selected-currency";

//function to add view in url query params
function setViewInUrl(view: "table" | "card") {
  const url = new URL(window.location.href);
  url.searchParams.set("view", view);
  window.history.replaceState({}, "", url.toString());
}

function getViewFromUrl(): "table" | "card" {
  if (typeof window === "undefined") return "table";
  const url = new URL(window.location.href);
  const view = url.searchParams.get("view");
  return view === "card" ? "card" : "table";
}


export default function OccupancyRoomTablePage({
  propertyId,
}: {
  propertyId: string;
}) {
  const symbol = GetUserSelectedCurrency()
  const [selectedFloorId, setSelectedFloorId] = useState<string | undefined>(
    undefined
  ); // Default to undefined for "all floors"
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"table" | "card">(getViewFromUrl());

  // Fetch data with the current filters
  const { data: roomData, isLoading } = useGetRoomwiseOccupancy(
    selectedFloorId,
    page
  );

  // Memoize the columns definition to prevent unnecessary re-renders
  const columns = useMemo<ColumnDef<TRoomOccupancy>[]>(
    () => [
      {
        header: "Floor - Room",
        cell: (info) => (
          <div className="flex items-center gap-2">
            <Link
              href={`${propertyId}/floor/${info.row.original.floorId}`}
              className="text-blue-600 font-semibold hover:underline"
            >
              F{info.row.original.floorNumber}
            </Link>
            <span>-</span>
            <Link
              href={`${propertyId}/floor/${info.row.original.floorId}/room/${info.row.original.roomId}`}
              className="text-blue-600 font-semibold hover:underline"
            >
              {info.row.original.roomNumber}
            </Link>
          </div>
        ),
      },
      {
        accessorKey: "availableBeds",
        header: "Avail. Beds",
        cell: (info) => {
          if (info.getValue() === 0) {
            return (
              <Badge variant={"available"} className="font-bold">
                {info.getValue() as number} <MdBed className="size-4!" />
              </Badge>
            );
          } else {
            if (info.row.original.availableBeds !== 1) {
              return (
                <Link
                  href={`${propertyId}/floor/${info.row.original.floorId}/room/${info.row.original.roomId}`}
                  className="flex items-center gap-2"
                  title="Assign Tenants"
                >
                  <Badge variant={"available"} className="font-bold">
                    {info.getValue() as number} <MdBed className="size-4!" />
                  </Badge>
                  <Plus className="size-4! bg-blue-600 text-white rounded-full" />
                </Link>
              );
            } else {
              return (
                <AssignTenantsSheet
                  roomId={info.row.original.roomId}
                  bedId={info.row.original.bedId ?? ""}
                  rentType={info.row.original.rentType}
                  rentPerBed={info.row.original.rentPerBed}
                >
                  <div
                    title="Assign Tenants"
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Badge variant={"available"} className="font-bold">
                      {info.getValue() as number} <MdBed className="size-4!" />
                    </Badge>
                    <Plus className="size-4! bg-blue-600 text-white rounded-full" />
                  </div>
                </AssignTenantsSheet>
              );
            }
          }
        },
      },



      {
        accessorKey: "occupiedBeds",
        header: "Occ. Beds",
        cell: (info) => (
          <Link
            href={`${propertyId}/floor/${info.row.original.floorId}/room/${info.row.original.roomId}`}
          >
            <Badge variant={"occupied"} className="font-bold">
              {info.getValue() as number} <MdBed className="size-4!" />
            </Badge>
          </Link>
        ),
      },
      {
        accessorKey: "totalBeds",
        header: "Total Beds",
        cell: (info) => (
          <Link
            href={`${propertyId}/floor/${info.row.original.floorId}/room/${info.row.original.roomId}`}
          >
            <Badge variant={"secondary"} className="font-bold">
              {info.getValue() as number} <MdBed className="size-4!" />
            </Badge>
          </Link>
        ),
      },
      {
        accessorKey: "rentType",
        header: "Rent Type",
        cell: (info) => (
          <Badge
            variant={
              info.row.original.rentType === "shared" ? "secondary" : "default"
            }
            className="font-bold capitalize"
          >
            {info.getValue() as string}
          </Badge>
        ),
      },

      {
        accessorKey: "rentPerBed",
        header: "Rent Per Bed",
        cell: (info) => (
          <p className="font-bold">{symbol} {info.getValue() as number}</p>
        ),
      },

    ],
    [propertyId, symbol]
  );

  // Memoize the table data
  const tableData = useMemo(
    () => roomData?.data.rooms || [],
    [roomData?.data.rooms]
  );

  // Memoize the floor options
  const floorOptions = useMemo(() => {
    return roomData?.data.floors || [];
  }, [roomData?.data.floors]);

  // Handler for filter changes
  const handleFloorChange = useCallback((value: string) => {
    setSelectedFloorId(value === "all" ? undefined : value);
    setPage(1); // Reset page on filter change
  }, []);

  // Handler for pagination
  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  return (
    <div className="space-y-4 ">
      <div className="flex items-center justify-between">
        <h2>Room Occupancy Table</h2>
        <Button variant={'outline'} onClick={() => {
          setView(view === "card" ? "table" : "card")
          setViewInUrl(view === "card" ? "table" : "card")
        }} size={'icon'}>
          {view === "card" ? <LayoutGrid /> : <List />}
        </Button>
      </div>
      {/* Floor Selector */}
      <div className="w-full md:w-64">
        <Select onValueChange={handleFloorChange} defaultValue="all">
          <SelectTrigger>
            <SelectValue placeholder="Select Floor Number" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Floors</SelectItem>
            {floorOptions.map((floor) => (
              <SelectItem key={floor._id} value={floor._id}>
                Floor {floor.floorNumber}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-md  w-[82vw] sm:w-full">
        {isLoading ? (
          <div className="p-6 flex justify-center">
            <Loader />
          </div>
        ) : (
          view === "table" ? <ReactTable columns={columns} data={tableData} /> : <div className="grid md:grid-cols-2 xl:grid-cols-3  gap-4">
            {
              tableData.map((room) => (
                <div key={room.roomId} className="section-style">
                  <div className="flex items-center justify-between" >
                    <div className="flex gap-2 items-center ">
                      <Button asChild variant={'outline'}>
                        <Link
                          href={`${propertyId}/floor/${room.floorId}`}
                          className="text-blue-600 font-semibold hover:underline "
                        >
                          Floor - {room.floorNumber}
                        </Link>
                      </Button>
                      <Button asChild variant={'outline'}>
                        <Link
                          href={`${propertyId}/floor/${room.floorId}/room/${room.roomId}`}
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          Room - {room.roomNumber}
                        </Link>
                      </Button>
                    </div>
                    {
                      room.availableBeds === 0 && (
                        <Badge variant={'occupied'} >
                          Occupied
                        </Badge>
                      )
                    }
                    {
                      room.availableBeds > 1 && (
                        <Button asChild>
                          <Link
                            href={`${propertyId}/floor/${room.floorId}/room/${room.roomId}`}
                            className="flex items-center gap-2"
                            title="Assign Tenants"
                          >

                            <Plus className="size-4! bg-secondary text-primary rounded-full" />

                            Assign
                          </Link>
                        </Button>
                      )
                    }

                    {
                      room.availableBeds === 1 && (
                        <AssignTenantsSheet
                          roomId={room.roomId}
                          bedId={room.bedId ?? ""}
                          rentType={room.rentType}
                          rentPerBed={room.rentPerBed}
                        >
                          <Button>
                            <Plus className="size-4! bg-secondary text-primary rounded-full" />
                            <span>Assign</span>
                          </Button>
                        </AssignTenantsSheet>
                      )
                    }



                  </div>

                  <div className="flex flex-col gap-2 mt-4 divide-y">
                    {
                      [
                        {
                          key: 'Room Type',
                          value: room.rentType
                        },
                        {
                          key: 'Room Rent',
                          value: room.rentPerBed
                        }
                      ].map((item) => (
                        <div key={item.key} className="flex justify-between items-center pb-2">
                          <span className="text-sm text-muted-foreground">{item.key}:</span>
                          {item.key === 'Room Rent' ? <span className="font-semibold text-sm lg:text-base capitalize">{symbol}{item.value}</span> : <Badge variant={item.value === 'shared' ? 'outline' : 'secondary'} className="font-bold h-8 capitalize">
                            {item.value}
                          </Badge>}

                        </div>
                      ))
                    }

                    {
                      [
                        {
                          key: 'Available Beds',
                          value: room.availableBeds
                        },
                        {
                          key: 'Occupied Beds',
                          value: room.occupiedBeds
                        },
                        {
                          key: 'Total Beds',
                          value: room.totalBeds
                        },


                      ].map((item) => (
                        <div key={item.key} className="flex justify-between items-center pb-2">
                          <span className="text-sm text-muted-foreground">{item.key}:</span>
                          <Badge variant={item.key === 'Available Beds' ? 'available' : item.key === 'Occupied Beds' ? 'occupied' : 'secondary'} className="font-bold">
                            {item.value} <MdBed className="size-4!" />
                          </Badge>
                        </div>
                      ))
                    }
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center pt-2">
        <Button
          onClick={goToPreviousPage}
          disabled={!roomData || roomData.currentPage === 1}
        >
          Previous
        </Button>
        <Badge variant="secondary" className="text-sm">
          Page {roomData?.currentPage ?? 1}/{roomData?.totalPages ?? 1}
        </Badge>
        <Button
          onClick={goToNextPage}
          disabled={!roomData || roomData.currentPage === roomData.totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
