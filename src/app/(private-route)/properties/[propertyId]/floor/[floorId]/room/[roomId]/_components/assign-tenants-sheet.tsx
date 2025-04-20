import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function AssignTenantsSheet({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="p-4">
        <SheetTitle>Assign Tenants</SheetTitle>
        <div className="">
            s
        </div>
      </SheetContent>
    </Sheet>
  );
}
