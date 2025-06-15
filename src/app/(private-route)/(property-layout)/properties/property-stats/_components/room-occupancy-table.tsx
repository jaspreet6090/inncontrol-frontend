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
import { Plus } from "lucide-react";
import AssignTenantsSheet from "@/app/(private-route)/properties/[propertyId]/floor/[floorId]/room/[roomId]/_components/assign-tenants-sheet";

export default function OccupancyRoomTablePage({
  propertyId,
}: {
  propertyId: string;
}) {
  const [selectedFloorId, setSelectedFloorId] = useState<string | undefined>(
    undefined
  ); // Default to undefined for "all floors"
  const [page, setPage] = useState(1);

  // Fetch data with the current filters
  const { data: roomData, isLoading } = useGetRoomwiseOccupancy(
    selectedFloorId,
    page
  );

  // Memoize the columns definition to prevent unnecessary re-renders
  const columns = useMemo<ColumnDef<TRoomOccupancy>[]>(
    () => [
      {
        accessorKey: "floorName",
        header: "Floor Name",
        cell: (info) => (
          <Link
            href={`${propertyId}/floor/${info.row.original.floorId}`}
            className="text-blue-600 font-semibold hover:underline"
          >
            {info.getValue() as string}
          </Link>
        ),
      },
      {
        accessorKey: "roomNumber",
        header: "Room Number",
        cell: (info) => (
          <Link
            href={`${propertyId}/floor/${info.row.original.floorId}/room/${info.row.original.roomId}`}
            className="text-blue-600 font-semibold hover:underline"
          >
            {info.getValue() as string}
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
          <p className="font-bold">₹ {info.getValue() as number}</p>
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
        accessorKey: "occupiedBeds",
        header: "Occupied Beds",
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
        accessorKey: "availableBeds",
        header: "Available Beds",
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
    ],
    [propertyId]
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
      <h2>Room Occupancy Table</h2>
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
      <div className="rounded-md border w-[82vw] sm:w-full">
        {isLoading ? (
          <div className="p-6 flex justify-center">
            <Loader />
          </div>
        ) : (
          <ReactTable columns={columns} data={tableData} />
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
