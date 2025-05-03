"use client";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  collectionMode,
  TCollectionMode,
  useExpenseStore,
} from "../_hooks/use-expense-store";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import useAddExpense from "../_hooks/use-add-expense";
import RequiredStar from "@/components/ui/required-star";
import { XIcon } from "lucide-react";

export default function AddExpenseSheet({
  children,
  combineCategories,
}: {
  children: React.ReactNode;
  combineCategories: TExpenseCategory[];
}) {
  const [open, setOpen] = useState(false);
  const store = useExpenseStore();
  const addExpense = useAddExpense(setOpen);

  const imageInputRef = useRef<HTMLInputElement>(null);


  return (
    <Sheet
      open={open}
      onOpenChange={(e) => {
        setOpen(e);
        store.resetExpense();
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className=" p-4 lg:p-8 ">
        <SheetTitle>Add Expense</SheetTitle>
        <SheetDescription className="hidden">
          Are you sure you want to add a new expense?
        </SheetDescription>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (addExpense.isPending) return;
            addExpense.mutate();
          }}
          className=" flex flex-col h-full overflow-hidden"
        >
          <div className="space-y-4 pb-8 px-1 flex-grow overflow-y-auto">
            <>
              <Label htmlFor="category" className="mb-1.5">
                Select Category <RequiredStar />
              </Label>

              <Select
                value={store.expense.categoryId ?? ""}
                onValueChange={(value) => {
                  const selectedCategory = combineCategories.find(
                    (category) => category._id === value
                  );

                  if (selectedCategory) {
                    store.setExpense({
                      ...store.expense,
                      categoryId: selectedCategory._id,
                    });
                  }
                }}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent className="w-full max-h-96">
                  {combineCategories.map((category) => (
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

            {store.expense.categoryId === "680b49dd9b27bae758324bce" && (
              <>
                <Label htmlFor="customCategoryName" className="mb-1.5">
                  Custom Category <RequiredStar />
                </Label>
                <Input
                  type="text"
                  id="customCategoryName"
                  placeholder="Custom Category Name"
                  value={store.expense.customCategoryName ?? ""}
                  onChange={(e) =>
                    store.setExpense({
                      ...store.expense,
                      customCategoryName: e.target.value,
                    })
                  }
                />
              </>
            )}
            <>
              <Label htmlFor="amount" className="mb-1.5">
                Amount <RequiredStar />
              </Label>

              <Input
                type="number"
                id="amount"
                placeholder="0"
                value={store.expense.amount ?? ""}
                onChange={(e) =>
                  store.setExpense({
                    ...store.expense,
                    amount: parseInt(e.target.value),
                  })
                }
              />
            </>

            <>
              <Label htmlFor="paidTo" className="mb-1.5">
                Paid To <RequiredStar />
              </Label>

              <Input
                type="text"
                id="paidTo"
                placeholder="Paid To"
                value={store.expense.paidTo ?? ""}
                onChange={(e) =>
                  store.setExpense({
                    ...store.expense,
                    paidTo: e.target.value,
                  })
                }
              />
            </>

            <>
              <Label htmlFor="description" className="mb-1.5">
                Description <RequiredStar />
              </Label>

              <Input
                type="text"
                id="description"
                placeholder="Description"
                value={store.expense.description ?? ""}
                onChange={(e) =>
                  store.setExpense({
                    ...store.expense,
                    description: e.target.value,
                  })
                }
              />
            </>

            <>
              <Label htmlFor="collectionMode" className="mb-1.5">
                Collection Mode <RequiredStar />
              </Label>

              <Select
                value={store.expense.collectionMode ?? ""}
                onValueChange={(value) => {
                  store.setExpense({
                    ...store.expense,
                    collectionMode: value as TCollectionMode,
                  });
                }}
              >
                <SelectTrigger id="collectionMode" className="w-full">
                  <SelectValue placeholder="Select a collection mode" />
                </SelectTrigger>
                <SelectContent className="w-full max-h-96">
                  {collectionMode.map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {mode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>

            <>
              <Label className="mb-1.5" htmlFor="date">
                Date <RequiredStar />
              </Label>
              <DatePicker
                initialDate={store.expense.date}
                onDateChange={(date) => {
                  store.setExpense({
                    ...store.expense,
                    date: date,
                  });
                }}
              />
            </>

            <>
              <Label className="mb-1.5" htmlFor="billImage">
                Bill Image{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>

              <Input
                ref={imageInputRef}
                type="file"
                id="billImage"
                onChange={(e) => {
                  if (e.target.files) {
                    const file = e.target.files[0];
                    store.setExpense({
                      ...store.expense,
                      billImage: {
                        preview: URL.createObjectURL(file),
                        file: file,
                      },
                    });
                  }
                }}
              />

              <div className="mt-2 h-64 border-2 border-dashed flex items-center justify-center rounded-md">
                {store.expense.billImage?.file ? (
                  <div className="relative w-full h-full">
                    <Image
                      src={store.expense.billImage.preview}
                      alt="Bill Image"
                      width={100}
                      height={100}
                      className="w-full h-full object-cover rounded-md"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="mt-2 absolute top-2 right-2"
                      onClick={() => {
                        imageInputRef.current!.value = "";
                        URL.revokeObjectURL(store.expense.billImage.preview);

                        store.setExpense({
                          ...store.expense,
                          billImage: {
                            preview: "",
                            file: null,
                          },
                        });
                      }}
                    >
                      <XIcon />
                    </Button>
                  </div>
                ) : (
                  <span className="text-muted-foreground text-sm">
                    No Image Upload
                  </span>
                )}
              </div>
            </>
          </div>
          <div className=" bg-background border-t grid grid-cols-2 gap-4 pt-4 lg:pt-8 ">
            <SheetClose asChild>
              <Button
                onClick={() => store.resetExpense()}
                variant="outline"
                className=""
              >
                Cancel
              </Button>
            </SheetClose>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
