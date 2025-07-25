"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ReactSelect from "@/components/ui/react-select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { dueCategories } from "@/constants/due-categories";
import { useTransactionStore } from "../_hooks/use-transaction-store";
import RequiredStar from "@/components/ui/required-star";
import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import useAddTransaction from "../_hooks/use-add-transaction";
import { useParams } from "next/navigation";

export default function AddTransactionSheet({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const guestId = params.guestId as string;
  const [open, setOpen] = useState(false);
  const { transaction, updateTransactionField, reseTDue } =
    useTransactionStore();
  const addTransaction = useAddTransaction(setOpen);

  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        reseTDue();
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="py-4">
        <SheetHeader>
          <SheetTitle>Add Due</SheetTitle>
        </SheetHeader>

        <div className="p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (addTransaction.isPending) return;
              updateTransactionField("tenantId", guestId);
              addTransaction.mutate();
            }}
            className="px-1 grid gap-4"
          >
            <div>
              <Label className="mb-1.5" htmlFor="category">
                Category <RequiredStar />
              </Label>
              <ReactSelect
                required
                placeholder="Select Category"
                id="category"
                options={dueCategories.map((cat) => ({
                  label: cat.name,
                  value: cat._id,
                }))}
                onChange={(selectedCategory) => {
                  if (selectedCategory && "value" in selectedCategory) {
                    if (selectedCategory.value === "681e1466f258881766c3c5b3") {
                      updateTransactionField(
                        "categoryId",
                        selectedCategory.value
                      );
                      updateTransactionField("categoryName", "");
                    } else {
                      updateTransactionField(
                        "categoryId",
                        selectedCategory.value
                      );
                      updateTransactionField(
                        "categoryName",
                        selectedCategory.label
                      );
                    }
                  }
                }}
              />
            </div>

            {transaction.categoryId === "681e1466f258881766c3c5b3" && (
              <div>
                <Label className="mb-1.5" htmlFor="customCategory">
                  Custom Category Name <RequiredStar />
                </Label>
                <Input
                  id="customCategory"
                  type="text"
                  placeholder="Custom Category Name"
                  value={transaction.categoryName}
                  onChange={(e) =>
                    updateTransactionField("categoryName", e.target.value)
                  }
                />
              </div>
            )}

            <div>
              <Label className="mb-1.5" htmlFor="amount">
                Amount <RequiredStar />
              </Label>
              <Input
                required
                id="amount"
                type="number"
                placeholder="Enter Amount"
                value={transaction.amount}
                onChange={(e) =>
                  updateTransactionField("amount", Number(e.target.value))
                }
              />
            </div>

            <div>
              <Label className="mb-1.5" htmlFor="dueDate">
                Due Date <RequiredStar />
              </Label>
              <DatePicker
                initialDate={transaction.dueDate}
                onDateChange={(selectedDate) => {
                  if (selectedDate) {
                    updateTransactionField("dueDate", selectedDate);
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t">
              <Button
                variant={"outline"}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                }}
              >
                Cancel
              </Button>

              <Button type="submit">Save</Button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
