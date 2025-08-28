import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useFinanceStore } from "../_hooks/use-finance-store";
import { Label } from "@/components/ui/label";
import RequiredStar from "@/components/ui/required-star";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { expenseCategory } from "@/constants/expense-category";
import { Input } from "@/components/ui/input";
import ReactSelect from "@/components/ui/react-select";
import { DatePicker } from "@/components/ui/date-picker";
import useAddFinance from "../_hooks/use-add-finance";
import { useState } from "react";

export default function AddFinanceSheet({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { finance, updateFinance } = useFinanceStore();
  const addEntry = useAddFinance(setOpen);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4">
        <SheetHeader>
          <SheetTitle>Add Finance</SheetTitle>
        </SheetHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (addEntry.isPending) return;
            addEntry.mutate();
          }}
        >
          <div className="space-y-4">
            <>
              <Label className="mb-1.5">Entry Type</Label>
              <ReactSelect
                isClearable={false}
                placeholder="Select a type"
                options={[
                  // { value: "expense", label: "Expense" },
                  { value: "income", label: "Income" },
                ]}
                value={
                  finance.type ? { value: finance.type, label: finance.type.charAt(0).toUpperCase() + finance.type.slice(1) } : null
                }
                onChange={(e) => {
                  if (e && "value" in e) {
                    updateFinance({
                      type: e.value as "expense" | "income",
                    });
                  }
                }}
              />
            </>

            <>
              <Label htmlFor="category" className="mb-1.5">
                Select Category <RequiredStar />
              </Label>

              <Select
                value={finance.categoryId ?? ""}
                onValueChange={(value) => {
                  const selectedCategory = expenseCategory.find(
                    (category) => category._id === value
                  );

                  if (selectedCategory) {
                    if (selectedCategory?._id === "680b49dd9b27bae758324bce") {
                      updateFinance({
                        category: "",
                        categoryId: selectedCategory?._id,
                      });
                    } else {
                      updateFinance({
                        categoryId: selectedCategory._id,
                        category: selectedCategory.name,
                      });
                    }
                  }
                }}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent className="w-full max-h-96">
                  {expenseCategory.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      <div className="flex items-center gap-2">
                        <span>{category.icon}</span>
                        <div className="flex flex-col">
                          <span className="font-semibold">{category.name}</span>
                          <span className="text-muted-foreground text-xs">
                            {category.description}
                          </span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>

            {finance.categoryId === "680b49dd9b27bae758324bce" && (
              <>
                <Label htmlFor="customCategoryName" className="mb-1.5">
                  Custom Category <RequiredStar />
                </Label>
                <Input
                  type="text"
                  id="customCategoryName"
                  placeholder="Custom Category Name"
                  value={finance.category ?? ""}
                  onChange={(e) =>
                    updateFinance({
                      category: e.target.value,
                    })
                  }
                />
              </>
            )}

            {/* <>
              <Label className="mb-1.5">Amount Type</Label>
              <ReactSelect
                isClearable={false}
                placeholder="Select a amount type"
                options={[
                  { value: "fixed", label: "Fixed" },
                  { value: "variable", label: "Variable" },
                ]}
                onChange={(e) => {
                  if (e && "value" in e) {
                    updateFinance({
                      amountType: e.value as "fixed" | "variable",
                    });
                  }
                }}
              />
            </> */}

            <>
              <Label htmlFor="amount" className="mb-1.5">
                Amount <RequiredStar />
              </Label>

              <Input
                type="number"
                id="amount"
                placeholder="0"
                value={finance.amount ?? ""}
                onChange={(e) =>
                  updateFinance({
                    amount: parseInt(e.target.value),
                  })
                }
              />
            </>

            <>
              <Label htmlFor="description" className="mb-1.5">
                Description
              </Label>

              <Input
                type="text"
                id="description"
                placeholder="Description"
                value={finance.description ?? ""}
                onChange={(e) =>
                  updateFinance({
                    description: e.target.value,
                  })
                }
              />
            </>

            <>
              <Label className="mb-1.5" htmlFor="date">
                Date <RequiredStar />
              </Label>
              <DatePicker
                initialDate={finance.date}
                onDateChange={(date) => {
                  updateFinance({
                    date,
                  });
                }}
              />
            </>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4  py-4 border-t">
            <SheetClose asChild>
              <Button variant={"outline"}>Cancel</Button>
            </SheetClose>
            <Button type="submit">Submit</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
