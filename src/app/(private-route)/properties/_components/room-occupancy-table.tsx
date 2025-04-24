"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import Loader from "@/components/global/loader";
import { useState } from "react";
import useGetRoomwiseOccupancy from "../_hooks/use-get-roomwise-occupancy";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Room = {
  _id: string;
  roomNumber: string;
  totalBeds: number;
  availableBeds: number;
  occupiedBeds: number;
};

const columns: ColumnDef<Room>[] = [
  { accessorKey: "roomNumber", header: "Room Number" },
  { accessorKey: "totalBeds", header: "Total Beds" },
  { accessorKey: "availableBeds", header: "Available Beds" },
  { accessorKey: "occupiedBeds", header: "Occupied Beds" },
];

export default function OccupancyRoomTablePage() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
  const [page, setPage] = useState(1);

  const { data: roomData, isLoading } = useGetRoomwiseOccupancy(
    selectedRoomId,
    page
  );

  console.log(roomData);
  const table = useReactTable({
    data: roomData?.data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const roomList = roomData?.data ?? [];

  return (
    <div className="space-y-4">
      {/* Room Selector */}
      <div className="w-full md:w-64">
        <Select
          onValueChange={(value) => {
            setSelectedRoomId(value === "all" ? undefined : value);
            setPage(1); // reset page on filter change
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Room Number" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Rooms</SelectItem>
            {roomList.map((room) => (
              <SelectItem key={room._id} value={room._id}>
                Room {room.roomNumber}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        {isLoading ? (
          <div className="p-6 flex justify-center">
            <Loader />
          </div>
        ) : roomData?.data?.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No data found.
          </div>
        ) : (
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.original._id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center pt-2">
        <Button
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          disabled={roomData?.currentPage === 1}
        >
          Previous
        </Button>
        <Badge variant={"secondary"} className="text-sm">
          Page {roomData?.currentPage ?? 1}/{roomData?.totalPages ?? 1}
        </Badge>
        <Button
          onClick={() => setPage((prev) => prev + 1)}
          disabled={roomData?.currentPage === roomData?.totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
