"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import AddRoleDialog from "./_components/add-role-dialog";
import { useState } from "react";
import GetAllWardans from "./_components/get-all-wardan-tab";
import GetAllAssignWardan from "./_components/get-all-assign-wardan";

type TTab = "all-wardans" | "assigned-wardans";
export default function Roles() {
    const [currentTab, setCurrentTab] = useState<TTab>("assigned-wardans");
    return (
        <main className="py-6 border-t">
            <div className="flex items-center justify-between mb-4">
                <h3>Wardans Management</h3>
                <AddRoleDialog>
                    <Button><Plus />Add Wardan</Button>
                </AddRoleDialog>
            </div>

            <div className="">
                {
                    [{
                        label: "Assigned Wardans",
                        value: "assigned-wardans",
                    }
                    ].map((tab) => (
                        <Button
                            size={"lg"}
                            key={tab.value}
                            variant={currentTab === tab.value ? "default" : "outline"}
                            className="mr-2 mb-4"
                            onClick={() => setCurrentTab(tab.value as TTab)}
                        >
                            {tab.label}
                        </Button>
                    ))
                }
            </div>


            {
                currentTab === "all-wardans" ? (
                    <GetAllWardans />) : (
                    <GetAllAssignWardan />
                )
            }
        </main>
    );
}