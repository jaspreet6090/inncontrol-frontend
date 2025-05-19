import { BellDot, BellIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { MdMoney } from "react-icons/md";
import { Button } from "../ui/button";

export default function Notifications() {
  const notifications = new Array(10).fill(0);
  return (
    <Sheet>
      <SheetTrigger asChild className="cursor-pointer">
    <Button variant="ghost" size={"icon"} > {notifications.length > 0 ? <BellDot className="size-6"/> : <BellIcon className="size-6"/>}</Button>
      </SheetTrigger>
      <SheetContent className="p-4">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto px-4 space-y-4">
          {notifications.map(() => (
            <div key={Math.random()} className="flex gap-2 items-start border-b pb-4">
              <MdMoney className="flex-shrink-0 size-6"/>
              <div className="">
                <p className="font-semibold">Notification Title</p>
                <p className="text-muted-foreground  text-xs">
                  Lorem ipsum dolor sit amet consectetur adipisicing elit. Iusto
                  assumenda quisquam nobis laboriosam voluptatem repellendus
                  amet blanditiis non fuga expedita?
                </p>
              </div>
            </div>
          ))}


          <Button className="mx-auto block">Load More</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
