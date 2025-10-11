import { Button } from "@/components/ui/button";
import { Pencil, Plus, Trash } from "lucide-react";
import AddTransactionSheet from "./add-transaction-sheet";
import useGetAllTransactions from "../_hooks/use-get-all-transactions";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import ReactTable from "@/components/react-table/table";
import { Badge } from "@/components/ui/badge";
import Loader from "@/components/global/loader";
import AdjustDueDailog from "./adjust-due-dailog";
import useDeleteDue from "../_hooks/use-delete-due";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";



const columnHelper = createColumnHelper<TDue>();
export default function Dues({ guestId, assignedTenantId }: { guestId: string, assignedTenantId?: string }) {
  const symbol = useUserCurrencySymbol()
  const [page, setPage] = useState(1);
  const deleteDue = useDeleteDue();
  const { data: transactionsData, isLoading } = useGetAllTransactions(
    page,
    10,
    guestId
  );

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("createdAt", {
        header: "Date",
        cell: (info) => new Date(info.getValue()).toLocaleDateString(),
      }),
      columnHelper.accessor("amount", {
        header: "Amount",
        cell: (info) => <p className="font-semibold">{symbol} {info.getValue()}</p>,
      }),
      columnHelper.accessor("categoryName", {
        header: "Category",
        cell: (info) => info.getValue(),
      }),
      columnHelper.display({
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <AdjustDueDailog dueData={row.original} assignedTenantId={assignedTenantId || ""} >
              <Button
                variant="outline"
                size="icon"
                title="Adjust Due"

              >
                <Pencil className="size-4" />
              </Button>
            </AdjustDueDailog>

            <ConfirmationDialog onConfirm={() => {
              deleteDue.mutate(row.original._id
              );
            }} title="Delete Due" description="Are you sure you want to delete this due? This action cannot be undone." buttonComponent={
              <Button

                className="w-full"
                title="Delete Due"
                disabled={deleteDue.isPending}
              >Delete</Button>
            }>
              <Button
                disabled={deleteDue.isPending}
                variant="destructive"
                size="icon"
                title="Delete Due"
                onClick={() => {
                  // Handle delete action here
                  console.log("Delete transaction:", row.original);
                }}
              >
                <Trash className="size-4" />
              </Button>
            </ConfirmationDialog>
          </div >
        ),
      })
    ];
  }, [symbol]) as ColumnDef<TDue>[];

  // Memoize the table data
  const tableData = useMemo(
    () => transactionsData?.data || [],
    [transactionsData]
  );

  // Handlers for pagination
  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);


  if (isLoading) {
    return <Loader />;
  }

  return (
    <section>
      <div className="flex justify-between items-center  mb-4">
        <h3>Dues</h3>
        <AddTransactionSheet>
          <Button>
            <Plus /> Add Due
          </Button>
        </AddTransactionSheet>
      </div>



      <div className="py-4 border-t">
        <ReactTable columns={columns} data={tableData} />

        {/* Pagination */}
        <div className="flex justify-between items-center pt-2">
          <Button
            onClick={goToPreviousPage}
            disabled={!transactionsData?.data || transactionsData.page === 1}
          >
            Previous
          </Button>
          <Badge variant="secondary" className="text-sm">
            Page {transactionsData?.page ?? 1} / {transactionsData?.totalPages ?? 1}
          </Badge>
          <Button
            onClick={goToNextPage}
            disabled={
              !transactionsData || transactionsData.page === transactionsData.totalPages
            }
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
}
