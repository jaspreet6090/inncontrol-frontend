"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LuBellPlus } from "react-icons/lu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  createColumnHelper,
  FilterFn,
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
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function Main() {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [currentGuest, setCurrentGuest] = useState<TGuestManagement | null>(
    null
  );
  const getUser = useGetCurrentUser();

  const {
    data: obj,
    isLoading,
    refetch,
  } = useGetGuests(getUser?.data?.propertyId ?? "", page);

  const exactNumberMatch: FilterFn<any> = (row, columnId, filterValue) => {
    const value: number = row.getValue(columnId);
    return value.toString() === filterValue;
  };

  const columnHelper = createColumnHelper<TGuestManagement>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("floorNumber", {
        cell: (info) => info.getValue(),
        header: () => <span>Floor No</span>,
        footer: (props) => props.column.id,
        filterFn: exactNumberMatch,
      }),
      columnHelper.accessor("roomNumber", {
        cell: (info) => info.getValue(),
        header: () => <span>Room No</span>,
        footer: (props) => props.column.id,
        filterFn: exactNumberMatch,
      }),
      columnHelper.accessor("username", {
        cell: (info) => info.getValue(),
        header: () => <span>Guest Name</span>,
        footer: (props) => props.column.id,
      }),
      columnHelper.accessor("totalAmount", {
        cell: (info) => info.getValue(),
        header: () => <span>Total(₹)</span>,
        footer: (props) => props.column.id,
      }),
      columnHelper.accessor("paidAmount", {
        cell: (info) => info.getValue(),
        header: () => <span>Paid(₹)</span>,
        footer: (props) => props.column.id,
      }),
      columnHelper.accessor("pendingAmount", {
        cell: (info) => info.getValue(),
        header: () => <span>Pending(₹)</span>,
        footer: (props) => props.column.id,
      }),
      columnHelper.accessor("paymentStatus", {
        cell: (info) => (
          <Badge
            variant={info.getValue() === "Paid" as PaymentStatus ? "secondary" : "full"}
            className="px-2 py-1"
          >
            {info.getValue()}
          </Badge>
        ),
        header: () => <span>Payment Status</span>,
        footer: (props) => props.column.id,
        filterFn: "equals",
      }),
      columnHelper.display({
        id: "actions",
        header: () => <span>Actions</span>,
        cell: (props) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex gap-4 items-center">
                <Button variant="outline" className="cursor-pointer">
                  Edit
                </Button>
                <Button variant="ghost" className="cursor-pointer">
                  <LuBellPlus />
                </Button>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => {
                  setOpen(true);
                  if (props.row.original.paymentStatus === "Paid"  as PaymentStatus) {
                    toast.error("No pending amount...");
                  } else {
                    setCurrentGuest(props.row.original);
                  }
                }}
              >
                Record Payment
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer text-red-500">
                Leave
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [columnHelper]
  );

  const tableData = useMemo(() => obj?.data || [], [obj?.data]);

  const table = useReactTable({
    columns,
    data: tableData,
    state: {
      columnFilters,
      globalFilter,
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    filterFns: {
      exactNumberMatch,
    },
  });

  const floorOptions = useMemo(
    () => Array.from(new Set(obj?.data.map((item) => item.floorNumber))),
    [obj?.data]
  );

  const roomOptions = useMemo(
    () => Array.from(new Set(obj?.data.map((item) => item.roomNumber))),
    [obj?.data]
  );

  const paymentStatusOptions = useMemo(
    () => Array.from(new Set(obj?.data.map((item) => item.paymentStatus))),
    [obj?.data]
  );

  const clearFilters = useCallback(() => {
    setColumnFilters([]);
    setGlobalFilter("");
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
      <div className="section-style mt-8 ">
        <h2 className="text-2xl font-bold mb-4">Guests</h2>
        <div className="p-5 flex flex-col gap-6">
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4 w-full items-start lg:items-center">
            <div className="w-full lg:w-auto lg:flex-1 lg:max-w-md">
              <Input
                placeholder="Search name..."
                value={globalFilter ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:flex-1 lg:justify-end">
              <div className="flex flex-wrap gap-3">
                <Select
                  value={
                    (columnFilters.find((f) => f.id === "floorNumber")
                      ?.value as string) || ""
                  }
                  onValueChange={(value) => {
                    setColumnFilters((prev) => [
                      ...prev.filter((f) => f.id !== "floorNumber"),
                      ...(value ? [{ id: "floorNumber", value }] : []),
                    ]);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[150px] lg:w-[140px] cursor-pointer">
                    <SelectValue placeholder="Floor" />
                  </SelectTrigger>
                  <SelectContent>
                    {floorOptions
                      .sort((a: any, b: any) => a - b)
                      .map((floor) => (
                        <SelectItem key={floor} value={floor.toString()}>
                          Floor {floor}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={
                    (columnFilters.find((f) => f.id === "roomNumber")
                      ?.value as string) || ""
                  }
                  onValueChange={(value) => {
                    setColumnFilters((prev) => [
                      ...prev.filter((f) => f.id !== "roomNumber"),
                      ...(value ? [{ id: "roomNumber", value }] : []),
                    ]);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[150px] lg:w-[140px] cursor-pointer">
                    <SelectValue placeholder="Room" />
                  </SelectTrigger>
                  <SelectContent>
                    {roomOptions
                      .sort((a: any, b: any) => a - b)
                      .map((room) => (
                        <SelectItem key={room} value={room.toString()}>
                          Room {room}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={
                    (columnFilters.find((f) => f.id === "paymentStatus")
                      ?.value as string) || ""
                  }
                  onValueChange={(value) => {
                    setColumnFilters((prev) => [
                      ...prev.filter((f) => f.id !== "paymentStatus"),
                      ...(value ? [{ id: "paymentStatus", value }] : []),
                    ]);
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

          {/* Table */}
          <div className="overflow-x-auto border rounded-lg">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className={cn(
                          "font-bold bg-neutral-100 dark:bg-neutral-900 border-b-2 border-primary"
                        )}
                      >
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
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row, i) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className={`${i % 2 === 0 ? "bg-muted/50" : ""} hover:bg-primary/10`}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No results found. Try adjusting your filters or search.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center pt-2">
            <Button
              onClick={goToPreviousPage}
              disabled={!obj?.data || obj?.currentPage === 1}
            >
              Previous
            </Button>
            <Badge variant="secondary" className="text-sm">
              Page {obj?.currentPage ?? 1}/{obj?.totalPages ?? 1}
            </Badge>
            <Button
              onClick={goToNextPage}
              disabled={!obj?.data || obj?.currentPage === obj?.totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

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
