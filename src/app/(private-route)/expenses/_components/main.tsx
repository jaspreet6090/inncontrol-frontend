"use client";

import { Button } from "@/components/ui/button";
import AddExpenseSheet from "./add-expense-sheet";
import { FiPlusCircle } from "react-icons/fi";
import AllExpensesTable from "./all-expenses-table";
import useGetExpenseMetrics from "../_hooks/use-get-expense-metrics";
import NoData from "@/components/global/no-data";
import Loader from "@/components/global/loader";
import { Badge } from "@/components/ui/badge";
import { expenseCategory } from "@/constants/expense-category";
import useGetCustomExpenseCategories from "../_hooks/use-get-custom-expense-categories";
import { ArrowDown, ChevronDown } from "lucide-react";

export default function Main() {
  const { data: expenseMetrics, isLoading } = useGetExpenseMetrics();
  const { data: userDefinedCategories } = useGetCustomExpenseCategories();

  const combineCategories = [
    expenseCategory[0],
    ...(userDefinedCategories || []),
    ...expenseCategory.slice(1),
  ];
  if (isLoading) return <Loader />;
  if (!expenseMetrics) return <NoData />;
  return (
    <main className=" container pb-16 pt-8">
      <section className="section-style ">
        <div className="flex flex-wrap items-center justify-between">
          <h2>Expenses</h2>
          <Badge className="text-sm">
            Total Categories -{" "}
            <span>{expenseMetrics.categories.length}</span>
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4  gap-8 mt-8">
          <div className="  border rounded-md shadow p-4 lg:p-6 flex flex-col gap-2">
            <span>All Categories</span>
            <p className="font-bold text-xl lg:text-3xl text-blue-600">
              ₹ {expenseMetrics?.totalExpense}
            </p>
            <p className="font-medium sm:text-lg  text-accent-foreground">
              {expenseMetrics.month} Total Expenses
            </p>
            <p className={`flex items-center gap-1  text-xs ${expenseMetrics.trend === "down" ? 'text-red-500' : 'text-green-500'}`}>{
              expenseMetrics.trend === "down" ? <ArrowDown size={12} /> : <ArrowDown size={12} className="rotate-180" />} <span className="font-bold">{expenseMetrics.percentChange}%</span> from last month</p>
          </div>

          {expenseMetrics.categories.map((cat, index) => (
            <div
              key={index}
              className="  border rounded-md shadow p-4 lg:p-6 flex flex-col gap-2"
            >
              <span>
                {" "}
                {cat.icon} {cat.categoryName}
              </span>
              <p className="font-bold text-xl lg:text-3xl">
                ₹ {cat.totalAmount}
              </p>
              <p className="font-medium text-lg  text-accent-foreground">
                Total Expenses
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-style mt-8">
        <div className="flex items-center justify-between">
          <h2>All Expenses</h2>
          <AddExpenseSheet combineCategories={combineCategories}>
            <Button size={"lg"}>
              <FiPlusCircle /> Add Expense
            </Button>
          </AddExpenseSheet>
        </div>

        <AllExpensesTable combineCategories={combineCategories}/>
      </section>
    </main>
  );
}
