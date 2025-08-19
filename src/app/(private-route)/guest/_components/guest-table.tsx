"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LuBellPlus, LuSearch } from "react-icons/lu";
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
import useGetGuests from "../_hooks/use-get-active-guest";
import useGuestGetProperty from "../_hooks/use-get-property";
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
import Link from "next/link";
import { useRouter } from "next/navigation";
import ChangeRentDateSheet from "./change-rent-date-sheet";

export default function GuestTable() {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [currentGuest, setCurrentGuest] = useState<TGuestManagement | null>(
    null
  );
  const [selectedFloorId, setSelectedFloorId] = useState<string>("");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [mailDialogOpen, setMailDialogOpen] = useState(false);
  const [guestToLeave, setGuestToLeave] = useState<string | null>(null);
  const [guestToEmail, setGuestToEmail] = useState<string | null>(null);
  const [guestId, setGuestId] = useState<string | null>(null);
  const [amountDetails, setAmountDetails] = useState<{
    security: number;
    due: number;
  }>({
    security: 0,
    due: 0,
  });

  const getUser = useGetCurrentUser();
  const propertyId = getUser?.data?.propertyId || "";
  const { data: floorsData } = useGuestGetProperty(propertyId);
  const router = useRouter();

  const paymentStatusFilter = columnFilters.find(
    (f) => f.id === "paymentStatus"
  )?.value as string;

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
    appliedSearchQuery
  );

  console.log("Guest Data", obj);
  const handleSentMail = useCallback((email: string, userId: string) => {
    setGuestId(userId);
    setGuestToEmail(email);
    setMailDialogOpen(true);
  }, []);

  const filteredData = useMemo(() => {
    if (!obj?.data) return [];
    return obj.data;
  }, [obj?.data]);

  const columnHelper = createColumnHelper<TGuestManagement>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("username", {
        cell: (info) => (
          <Link
            className="hover:underline "
            href={`/guest/${info.row.original.userId}`}
          >
            {info.getValue()}
          </Link>
        ),
        header: "Guest Name",
      }),
      columnHelper.display({
        header: "Floor - Room",
        cell: (info) => {
          const { floorNumber, roomNumber } = info.row.original;
          return (
            <p>
              <span className="font-semibold">F{floorNumber}</span> -  <span className="font-semibold">{roomNumber}</span>
            </p>
          );
        },
      }),


      columnHelper.accessor("totalAmount", {
        cell: (info) => <p className="font-bold">₹{info.getValue() ?? "0"}</p>,
        header: "Total",
      }),
      columnHelper.accessor("paidAmount", {
        cell: (info) => (
          <p className="font-bold text-green-600">₹{info.getValue() ?? "0"}</p>
        ),
        header: "Paid",
      }),
      columnHelper.accessor("pendingAmount", {
        cell: (info) => (
          <p className="font-bold text-red-500">₹{info.getValue() ?? "0"}</p>
        ),
        header: "Dues",
      }),
      columnHelper.accessor("paymentStatus", {
        cell: (info) => {
          const status = info.getValue();
          let variant: "available" | "full" | "occupied" = "full";

          if (status === "Paid") {
            variant = "available";
          } else if (status === "Pending") {
            variant = "full";
          } else if (status === "Partial") {
            variant = "occupied";
          }

          return (
            <Badge variant={variant}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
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
                  className="cursor-pointer"
                  onClick={() => {
                    router.push(
                      `/guest/${props.row.original._id}/rent-history`
                    );
                  }}
                >
                  Rent History
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <ChangeRentDateSheet tenantId={props.row.original._id}  prevStartDate={props.row.original.startDate ?? ""}/>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-red-500"
                  onClick={() => {
                    setGuestToLeave(props.row.original._id);
                    setAmountDetails({
                      security: props.row.original.securityAmount ?? 0,
                      due: props.row.original.pendingAmount ?? 0,
                    });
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
              onClick={() =>
                handleSentMail(
                  props.row.original.email,
                  props.row.original.userId || ""
                )
              }
            >
              <LuBellPlus />
            </Button>
          </div>
        ),
      }),
    ],
    [columnHelper, handleSentMail]
  ) as ColumnDef<TGuestManagement>[];

  const floorOptions = useMemo(() => {
    if (!floorsData) return [];
    return floorsData.map((floor) => ({
      _id: floor._id,
      floorNumber: floor.floorNumber,
    }));
  }, [floorsData]);

  const roomOptions = useMemo(() => {
    if (!floorsData || !selectedFloorId) return [];
    const selectedFloor = floorsData.find(
      (floor) => floor._id === selectedFloorId
    );
    return selectedFloor?.rooms || [];
  }, [floorsData, selectedFloorId]);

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

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const applySearch = useCallback(() => {
    setAppliedSearchQuery(searchQuery);
    setPage(1);
  }, [searchQuery]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      applySearch();
    }
  };

  const clearFilters = useCallback(() => {
    setColumnFilters([]);
    setSearchQuery("");
    setAppliedSearchQuery("");
    setSelectedFloorId("");
    setSelectedRoomId("");
    setPage(1);
  }, []);

  const hasFilters = useMemo(() => {
    return (
      columnFilters.length > 0 ||
      selectedFloorId ||
      selectedRoomId ||
      appliedSearchQuery
    );
  }, [columnFilters, selectedFloorId, selectedRoomId, appliedSearchQuery]);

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
    <>
      <div className="section-style">
        <h2 className="mb-4">Active Guests</h2>
        <div className="flex flex-col gap-6">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LuSearch className="text-gray-400" />
              </div>
              <Input
                placeholder="Search by name..."
                value={searchQuery}
                onChange={handleSearchInput}
                onKeyDown={handleKeyDown}
                className="w-full pl-10 pr-20"
              />
              <Button
                onClick={applySearch}
                className="absolute right-0 top-1/2 -translate-y-1/2 h-10 px-3 bg-black hover:bg-gray-800 text-white rounded-none rounded-tr-md rounded-br-md"
                disabled={!searchQuery.trim()}
              >
                Search
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Select
                value={selectedFloorId}
                onValueChange={(value) => {
                  const floor = floorOptions.find((f) => f._id === value);
                  handleFloorChange(floor?._id || "");
                }}
              >
                <SelectTrigger className="w-full border-accent-foreground/40">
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
                <SelectTrigger className="w-full border-accent-foreground/40">
                  <SelectValue placeholder="Room" />
                </SelectTrigger>
                <SelectContent>
                  {roomOptions
                    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))
                    .map((room) => (
                      <SelectItem key={room._id} value={room._id}>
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
                <SelectTrigger className="w-full border-accent-foreground/40">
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

              <Button
                onClick={clearFilters}
                className="w-full"
                size="lg"
                disabled={!hasFilters}
                variant={hasFilters ? "default" : "outline"}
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
        security={amountDetails?.security || 0}
        due={amountDetails?.due || 0}
      />

      <SentMailDialog
        userId={guestId ?? ""}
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
    </>
  );
}
