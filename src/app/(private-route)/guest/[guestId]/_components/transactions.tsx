import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import AddTransactionSheet from "./add-transaction-sheet";
import useGetAllTransactions from "../_hooks/use-get-all-transactions";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import ReactTable from "@/components/react-table/table";
import { Badge } from "@/components/ui/badge";
import Loader from "@/components/global/loader";

const columnHelper = createColumnHelper<TTransaction>();
export default function Transactions({ guestId }: { guestId: string }) {
  const [page, setPage] = useState(1);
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
        cell: (info) => <p className="font-semibold">₹ {info.getValue()}</p>,
      }),
      columnHelper.accessor("categoryName", {
        header: "Category",
        cell: (info) => info.getValue(),
      }),
    ];
  }, []) as ColumnDef<TTransaction>[];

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
        <h3>Transactions</h3>
        <AddTransactionSheet>
          <Button>
            <Plus /> Add Transaction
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
