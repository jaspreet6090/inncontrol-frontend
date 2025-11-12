import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import AddRoleDialog from "./_components/add-role-dialog";

export default function Roles() {
    return (
        <main className="py-6 border-t">
            <div className="flex items-center justify-between mb-4">
                <h3>Roles Access</h3>
                <AddRoleDialog>
                    <Button><Plus />Add Staff</Button>
                </AddRoleDialog>
            </div>

            <div className="">

            </div>
        </main>
    );
}