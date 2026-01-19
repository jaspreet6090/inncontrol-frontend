"use client";
import { Button } from "@/components/ui/button";
import { BellIcon, PlusIcon, UserIcon } from "lucide-react";
import { useEffect, useState } from "react";
import PastAnnouncements from "./past-announcements";
import { useRouter, useSearchParams } from "next/navigation";
import AddAnnouncements from "./add-announcements";
import LeadDialog from "./lead-dailog";
import AllCustomers from "./all-customers";
import useGetCrmStats from "../_hooks/use-get-crm-stats";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

const tabs = [
  { label: "Announcements", value: "announcements" },
  { label: "Customers", value: "customers" },
];

export default function CrmMain() {
  const [activeTab, setActiveTab] = useState<"announcements" | "customers">(
    "announcements"
  );
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  const router = useRouter();
  const searchParams = useSearchParams();

  const { data: crmStats } = useGetCrmStats();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) {
      setActiveTab(tab as "announcements" | "customers");
    } else {
      setActiveTab("announcements");
    }
  }, [searchParams]);


  return (
    <main className="container pb-16 pt-8 grid grid-cols-1">
      <section className="section-style">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <h2>Customer Relationship Management</h2>
          <div className="flex items-center gap-4">
            <LeadDialog type="add" propertyId={propertyId}>
              <Button variant="outline">
                <PlusIcon className="w-4 h-4" />
                Customer
              </Button>
            </LeadDialog>
            <AddAnnouncements propertyId={propertyId}>
              <Button>
                <PlusIcon className="w-4 h-4" />
                Announcements
              </Button>
            </AddAnnouncements>
          </div>
        </div>

        <div className="flex items-center  gap-4">
          {[
            {
              label: "Announcements",
              value: crmStats?.announcementCount || 0,
              icon: <BellIcon className="w-4 h-4 lg:w-6 lg:h-6" />,
            },
            {
              label: "Customers",
              value: crmStats?.leadCount || 0,
              icon: <UserIcon className="w-4 h-4 lg:w-6 lg:h-6" />,
            },

            {
              label: "Active Guests",
              value: crmStats?.activeTenantCount || 0,
              icon: <UserIcon className="w-4 h-4 lg:w-6 lg:h-6" />,
            },
          ].map((item, index) => (
            <div key={index} className="border rounded-lg p-4 w-48 ">
              <div className="flex items-center gap-2 text-2xl lg:text-3xl">
                {item.icon}
                <span className=" font-bold">{item.value}</span>
              </div>
              <span className="lg:text-lg font-medium mt-2">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 md:w-1/2 my-6">
        {tabs.map((item, index) => (
          <Button
            type="button"
            key={index}
            className="h-10"
            aria-label={item.label}
            aria-pressed={activeTab === item.value}
            title={item.label}
            variant={activeTab === item.value ? "default" : "outline"}
            onClick={() => {
              setActiveTab(item.value as "announcements" | "customers");
              router.push(`crm?tab=${item.value}`);
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {activeTab === "announcements" && (
        <PastAnnouncements propertyId={propertyId || ""} />
      )}
      {activeTab === "customers" && (
        <AllCustomers propertyId={propertyId || ""} />
      )}
    </main>
  );
}
