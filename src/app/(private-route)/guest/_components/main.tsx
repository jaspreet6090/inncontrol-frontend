"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LuBellPlus } from "react-icons/lu";
import {
  ColumnFiltersState,
  createColumnHelper,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import UpdateSheet from "./update-sheet";
import useGetGuests from "../_hooks/use-get-guest";
import useGetProperty from "../../properties/_hooks/use-get-property";
import useGetRooms from "../../properties/[propertyId]/floor/[floorId]/room/[roomId]/_hooks/use-get-room";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import Loader from "@/components/global/loader";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { toast } from "sonner";
import ReactTable from "@/components/react-table/table";
import { LeaveGuestDialog } from "./leave-guest";
import { SentMailDialog } from "./sent-mail";

export default function Main() {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [currentGuest, setCurrentGuest] = useState<TGuestManagement | null>(null);
  const [selectedFloorId, setSelectedFloorId] = useState<string>("");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [mailDialogOpen, setMailDialogOpen] = useState(false);
  const [guestToLeave, setGuestToLeave] = useState<string | null>(null);
  const [guestToEmail, setGuestToEmail] = useState<string | null>(null);

  const getUser = useGetCurrentUser();
  const propertyId = getUser?.data?.propertyId || "";
  const { data: propertyObj } = useGetProperty(propertyId);
  const { data: roomsData } = useGetRooms(selectedFloorId);

  const paymentStatusFilter = columnFilters.find(f => f.id === "paymentStatus")?.value as string;

  const {
    data: obj,
    isLoading,
    refetch,
  } = useGetGuests(
    propertyId,
    page,
    selectedFloorId,
    selectedRoomId,
    paymentStatusFilter,
    searchQuery.length >= 3 ? searchQuery : undefined
  );

  const handleSentMail = useCallback((email: string) => {
    setGuestToEmail(email);
    setMailDialogOpen(true);
  }, []);

  const filteredData = useMemo(() => {
    if (!obj?.data) return [];
    
    if (searchQuery && searchQuery.length < 3) {
      return obj.data.filter(guest => 
        guest.username.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return obj.data;
  }, [obj?.data, searchQuery]);

  const columnHelper = createColumnHelper<TGuestManagement>();

  const columns = useMemo(() => [
    columnHelper.accessor("floorNumber", {
      cell: (info) => info.getValue(),
      header: "Floor",
    }),
    columnHelper.accessor("roomNumber", {
      cell: (info) => info.getValue(),
      header: "Room",
    }),
    columnHelper.accessor("username", {
      cell: (info) => info.getValue(), // Removed highlight logic
      header: "Guest Name",
    }),
    columnHelper.accessor("totalAmount", {
      cell: (info) => <p className="font-bold">₹{info.getValue()}</p>,
      header: "Total",
    }),
    columnHelper.accessor("paidAmount", {
      cell: (info) => <p className="text-green-500">₹{info.getValue()}</p>,
      header: "Paid",
    }),
    columnHelper.accessor("pendingAmount", {
      cell: (info) => <p className="text-red-500">₹{info.getValue()}</p>,
      header: "Dues",
    }),
    columnHelper.accessor("paymentStatus", {
      cell: (info) => {
        const status = info.getValue();
        let variant: "available" | "full" | "occupied" = "full";
        const className = "px-2 py-1";

        if (status === "Paid") {
          variant = "available";
        } else if (status === "Pending") {
          variant = "full";
        } else if (status === "partial") {
          variant = "occupied";
        }

        return (
          <Badge variant={variant} className={className}>
            {status}
          </Badge>
        );
      },
      header: "Payment Status",
    }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: (props) => (
        <div className="flex gap-4 items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="cursor-pointer">
                Edit
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => {
                  setOpen(true);
                  if (props.row.original.paymentStatus === "Paid") {
                    toast.error("No pending amount...");
                  } else {
                    setCurrentGuest(props.row.original);
                  }
                }}
              >
                Record Payment
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer text-red-500"
                onClick={() => {
                  setGuestToLeave(props.row.original._id);
                  setLeaveDialogOpen(true);
                }}
              >
                Leave
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            className="cursor-pointer"
            onClick={() => handleSentMail(props.row.original.email)}
          >
            <LuBellPlus />
          </Button>
        </div>
      ),
    }),
  ], [columnHelper, handleSentMail]) as ColumnDef<TGuestManagement>[];

  const floorOptions = useMemo(() => {
    if (!propertyObj?.floors) return [];
    return propertyObj.floors.map((floor) => ({
      _id: floor._id,
      floorNumber: floor.floorNumber,
    }));
  }, [propertyObj?.floors]);

  const roomOptions = useMemo(() => {
    if (!roomsData) return [];
    return roomsData.map((room) => ({
      _id: room._id,
      roomNumber: room.roomNumber,
    }));
  }, [roomsData]);

  const paymentStatusOptions = ["Paid", "Pending", "partial"];

  const handleFloorChange = useCallback((floorId: string) => {
    setSelectedFloorId(floorId);
    setSelectedRoomId("");
    setPage(1);
  }, []);

  const handleRoomChange = useCallback((roomId: string) => {
    setSelectedRoomId(roomId);
    setPage(1);
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setPage(1);
  };

  const clearFilters = useCallback(() => {
    setColumnFilters([]);
    setSearchQuery("");
    setSelectedFloorId("");
    setSelectedRoomId("");
    setPage(1);
  }, []);

  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  const handleSheetClose = useCallback(() => {
    setOpen(false);
    setCurrentGuest(null);
    refetch();
  }, [refetch]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <main className="container pb-16 pt-8">
      <div className="section-style">
        <h2 className="text-2xl font-bold mb-4">Guests</h2>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row gap-4 w-full items-start lg:items-center">
            <div className="w-full lg:w-auto lg:flex-1 lg:max-w-md">
              <Input
                placeholder="Search by name (min 3 characters)..."
                value={searchQuery}
                onChange={handleSearch}
                className="w-full"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:flex-1 lg:justify-end">
              <div className="flex flex-wrap gap-3">
                <Select
                  value={selectedFloorId}
                  onValueChange={(value) => {
                    const floor = floorOptions.find((f) => f._id === value);
                    handleFloorChange(floor?._id || "");
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[150px] lg:w-[140px] cursor-pointer">
                    <SelectValue placeholder="Floor" />
                  </SelectTrigger>
                  <SelectContent>
                    {floorOptions
                      .sort((a, b) => a.floorNumber - b.floorNumber)
                      .map((floor) => (
                        <SelectItem key={floor._id} value={floor._id}>
                          Floor {floor.floorNumber}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={selectedRoomId}
                  onValueChange={handleRoomChange}
                  disabled={!selectedFloorId}
                >
                  <SelectTrigger className="w-full sm:w-[150px] lg:w-[140px] cursor-pointer">
                    <SelectValue placeholder="Room" />
                  </SelectTrigger>
                  <SelectContent>
                    {roomOptions
                      .sort((a: any, b: any) => a.roomNumber - b.roomNumber)
                      .map((room) => (
                        <SelectItem key={room._id} value={room._id as string}>
                          Room {room.roomNumber}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={paymentStatusFilter || ""}
                  onValueChange={(value) => {
                    setColumnFilters((prev) => [
                      ...prev.filter((f) => f.id !== "paymentStatus"),
                      ...(value ? [{ id: "paymentStatus", value }] : []),
                    ]);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[150px] lg:w-[140px] cursor-pointer">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={clearFilters}
                variant="outline"
                className="w-full sm:w-auto sm:ml-auto lg:ml-2"
              >
                Clear All
              </Button>
            </div>
          </div>

          <ReactTable 
            columns={columns} 
            data={filteredData} 
            className="border rounded-lg"
          />

          <div className="flex justify-between items-center pt-2">
            <Button
              onClick={goToPreviousPage}
              disabled={!obj?.data || page === 1}
            >
              Previous
            </Button>
            <Badge variant="secondary" className="text-sm">
              Page {obj?.currentPage ?? 1}/{obj?.totalPages ?? 1}
            </Badge>
            <Button
              onClick={goToNextPage}
              disabled={!obj?.data || page === (obj?.totalPages ?? 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <LeaveGuestDialog
        open={leaveDialogOpen}
        onOpenChange={setLeaveDialogOpen}
        guestId={guestToLeave || ""}
        onSuccess={refetch}
      />

      <SentMailDialog
        open={mailDialogOpen}
        onOpenChange={setMailDialogOpen}
        email={guestToEmail || ""}
      />

      {open && currentGuest && (
        <UpdateSheet
          props={currentGuest}
          open={open}
          setOpen={handleSheetClose}
        >
          <span className="w-full">Create Transaction</span>
        </UpdateSheet>
      )}
    </main>
  );
}