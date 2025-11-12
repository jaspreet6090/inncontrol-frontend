"use client";

import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import useGetRentHistory from "../_hooks/use-get-rent-history";
import { useCallback, useMemo, useState } from "react";
import ReactTable from "@/components/react-table/table";
import Loader from "@/components/global/loader";
import NoData from "@/components/global/no-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
import { DeleteTransactionDialog } from "../update-transaction/_components/delete-transaction-dailog";
import { EditTransactionDialog } from "../update-transaction/_components/edit-transaction-dialog";

export default function RentHistory({ guestId, insideGuestProfile }: { guestId: string, insideGuestProfile?: boolean }) {
  const symbol = useUserCurrencySymbol()
  const [page, setPage] = useState(1);
  const router = useRouter();

  // Rent history
  const { data, isLoading } = useGetRentHistory(guestId, page, 10);

  console.log(data);

  const columnHelper = createColumnHelper<TRentHistory>();

  const columns = useMemo(
    () => [
      columnHelper.accessor("createdAt", {
        header: "Date",
        cell: (info) => new Date(info.getValue()).toLocaleDateString(),
      }),
      columnHelper.accessor("amount", {
        header: "Amount",
        cell: (info) => <p className="font-semibold">{symbol} {info.getValue()}</p>,
      }),
      columnHelper.accessor("propertyId.name", {
        header: "Property",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("type", {
        header: "Type",
        cell: (info) =>
          info.getValue().charAt(0).toUpperCase() + info.getValue().slice(1),
      }),
      columnHelper.accessor("method", {
        header: "Method",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("note", {
        header: "Note",
        cell: (info) => (
          <p className="max-w-sm break-words">{info.getValue()}</p>
        ),
      }),
      columnHelper.accessor("createdById.name", {
        header: "Created By",
        cell: (info) => info.getValue(),
      }),
      columnHelper.display({
        header: "Actions",
        cell: ({ row }) => <div className="flex gap-2"  >
          <DeleteTransactionDialog
            tranxId={row.original._id}
            propertyId={row.original.propertyId._id}
            guestId={guestId}
          />

          <EditTransactionDialog tranxId={row.original._id} propertyId={row.original.propertyId._id} guestId={guestId} prevAmount={row.original.amount} />
        </div>,
      }),
    ],
    [columnHelper, symbol, guestId]
  ) as ColumnDef<TRentHistory>[];

  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  if (isLoading) {
    return <Loader />;
  }

  if (!data) {
    return <NoData />;
  }

  return (
    <main className=" container pb-16 pt-8">
      <section className={`${!insideGuestProfile ? "bg-background p-4 lg:p-8 border rounded-lg" : ""}`}>
        {
          !insideGuestProfile ? (
            <div className="flex item-center">
              <Button variant={"ghost"} size={"icon"} onClick={() => router.back()}>
                <ArrowLeft />
              </Button>
              <h2 className="ml-2">Rent History</h2>
            </div>
          ) : (
            <h2>Passbook</h2>
          )
        }
        {
          data.data.name && <p className="text-lg mt-6">
            Guest Name : <span className="font-semibold">{data.data.name}</span>
          </p>
        }

        <div className="mt-6">
          <ReactTable
            columns={columns}
            data={data.data.rentHistory ?? []}
            className="border rounded-lg"
          />

          <div className="flex justify-between items-center pt-2">
            <Button onClick={goToPreviousPage} disabled={page === 1}>
              Previous
            </Button>
            <Badge variant="secondary" className="text-sm">
              Page {data.currentPage ?? 1}/{data.totalPages ?? 1}
            </Badge>
            <Button
              onClick={goToNextPage}
              disabled={page === (data.totalPages ?? 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
