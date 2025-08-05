"use client";

import { Button } from "@/components/ui/button";
import { ForkKnife, Home, } from "lucide-react";
import { useEffect, useState } from "react";
// import { FaMoneyBill } from "react-icons/fa6";

const tabs = [
    { label: "Home", icon: <Home />, tab: "home" },
    // { label: "Passbook", icon: <FaMoneyBill />, tab: "passbook" },
    // { label: "Laundry", icon: <WashingMachine />, tab: "laundry" },
    // { label: "Announcements", icon: <Megaphone />, tab: "announcements" },
    { label: "Mess", icon: <ForkKnife />, tab: "mess" },
];

export default function AsideMenu({ propertyId }: { propertyId: string }) {
    const [currentTab, setCurrentTab] = useState("home");

    useEffect(() => {
        const url = new URL(window.location.href);
        const tab = url.searchParams.get("tab");
        setCurrentTab(tab || "home");
    }, []);

    function handleTabChange(tab: string) {

        if (tab === 'mess') window.location.href = `${window.location.origin}/${propertyId}/mess-menu`;
        const url = new URL(window.location.href);
        url.searchParams.set("tab", tab);
        window.history.pushState({}, "", url.toString());
        setCurrentTab(tab);
    }





    return (
        <>
            {/* Aside menu visible only on md and above */}
            <aside className="section-style hidden md:flex flex-col gap-2 sticky top-20 overflow-auto">
                <h2 className="mb-2">Tabs</h2>
                <div className="grid grid-cols-1 gap-2">
                    {tabs.map((tab, index) => (
                        <Button
                            key={index}
                            variant={currentTab === tab.tab ? "default" : "outline"}
                            className="w-full justify-start"
                            onClick={() => handleTabChange(tab.tab)}
                        >
                            {tab.icon}
                            <span className="ml-2">{tab.label}</span>
                        </Button>
                    ))}
                </div>
            </aside>

            {/* Sticky bottom bar for mobile only */}
            <div className="fixed bottom-0 left-0 w-full bg-accent h-14 flex md:hidden items-center justify-around z-50 shadow-md">
                {tabs.map((tab, index) => (
                    <Button
                        key={index}
                        variant={currentTab === tab.tab ? "default" : "ghost"}
                        className="flex flex-col items-center gap-1"
                        onClick={() => handleTabChange(tab.tab)}
                    >
                        {tab.icon}
                        {/* Optional label below icon if desired */}
                        {/* <span className="text-xs">{tab.label}</span> */}
                    </Button>
                ))}
            </div>
        </>
    );
}
