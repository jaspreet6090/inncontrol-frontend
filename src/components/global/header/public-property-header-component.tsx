import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";

export default function PublicPropertyHeader() {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" >
                    <Menu/>
                </Button>
            </SheetTrigger>

            <SheetContent>
                <h4>Public Property</h4>
            </SheetContent>
        </Sheet>
    );
}