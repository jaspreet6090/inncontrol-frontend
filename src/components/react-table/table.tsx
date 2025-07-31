"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { cn } from "@/lib/utils";

interface ReactTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  className?: string;
  headerClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  emptyState?: React.ReactNode;
}

export default function ReactTable<TData>({
  columns,
  data,
  // className,
  headerClassName,
  rowClassName,
  cellClassName,
  emptyState = (
    <TableCell
      colSpan={columns.length}
      className="h-24 text-center text-muted-foreground"
    >
      No results found :) <br /> Try adjusting your filters or search.
    </TableCell>
  ),
}: ReactTableProps<TData>) {
  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="rounded-md border w-full">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header, index) => (
                <TableHead
                  key={header.id}
                  className={cn(
                    "font-bold bg-neutral-100 dark:bg-neutral-900 border-b-2 border-primary",
                    index === 0 && "sticky left-0 z-20 bg-neutral-100 dark:bg-neutral-900 shadow-md",
                    // index === 1 && "sticky left-[100px]  z-20 bg-neutral-100 dark:bg-neutral-900 shadow-md",
                    headerClassName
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
            table.getRowModel().rows.map((row, index) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className={cn(
                  index % 2 === 0 ? "bg-muted/50" : "",
                  "hover:bg-primary/10",
                  rowClassName
                )}
              >
                {row.getVisibleCells().map((cell, cellIndex) => (
                  <TableCell key={cell.id} className={cn(cellClassName, cellIndex === 0 && "sticky left-0 z-10 bg-white dark:bg-neutral-900 shadow-md",
                    // cellIndex === 1 && "sticky left-[100px] z-10 bg-white dark:bg-neutral-900 shadow-md"
                    
                    )}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>{emptyState}</TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
