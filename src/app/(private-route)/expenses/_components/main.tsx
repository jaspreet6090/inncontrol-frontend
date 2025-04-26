"use client";

import { Button } from "@/components/ui/button";
import AddExpenseSheet from "./add-expense-sheet";
import { FiPlusCircle } from "react-icons/fi";


export default function Main() {

  return <div className="section-style font-bold text-3xl mt-8 mx-4">In Development 😓</div>
  return (
    <main className=" container pb-16 pt-8">
      <section className="section-style ">
        <h2>Expenses</h2>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {new Array(5).fill(0).map((_, index) => (
            <div
              key={index}
              className="h-[200px] border rounded-md shadow hover:scale-105 duration-300"
            >
              {index}
            </div>
          ))}
        </div>
      </section>

      <section className="section-style mt-8">
        <AddExpenseSheet>
            <Button>
             <FiPlusCircle/>   Add Expense
            </Button>
        </AddExpenseSheet>
      </section>
    </main>
  );
}
