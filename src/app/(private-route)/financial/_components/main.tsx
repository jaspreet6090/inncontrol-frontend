"use client";

import { Button } from "@/components/ui/button";


import { useGetCurrentUser } from "@/hooks/use-get-current-user";

import MonthlyTransactionTable from "./monthly-transaction-table";
import { useState } from "react";
import Financials from "./financials";
import ReactSelect from "@/components/ui/react-select";
import Dues from "./dues";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

const tabsOptions = [

  "Monthly Summary",
  "Dues",
  "Add Income",
]

function setTabInQuery(tab: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("tab", tab);
  window.history.replaceState({}, "", url.toString());
}

function getTabFromQuery() {
  if (typeof window === "undefined") return null;
  const url = new URL(window.location.href);
  const tab = url.searchParams.get("tab");
  return tab;
}
export default function Main() {
  const [currentTab, setCurrentTab] = useState(getTabFromQuery() || "Monthly Summary")
  const currentUser = useGetCurrentUser();
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";



  return (
    <main className=" container pb-16 pt-8 grid grid-cols-1">
      <div className="my-6">
        <div className=" hidden sm:flex items-center gap-2">
          {
            tabsOptions.map((tab, index) => (
              <Button key={index} onClick={() => { setCurrentTab(tab); setTabInQuery(tab) }} variant={currentTab === tab ? "default" : "outline"} size={"lg"} className=" mr-2">
                {tab}
              </Button>
            ))
          }
        </div>

        <ReactSelect
          options={tabsOptions.map((option) => ({
            value: option,
            label: option,
          }))}
          value={tabsOptions.includes(currentTab) ? { value: currentTab, label: currentTab } : null}
          onChange={(e) => {
            if (e && "value" in e) {
              setCurrentTab(e.value);
              setTabInQuery(e.value);
            }
          }}
          className="sm:hidden"
          isClearable={false}
          isSearchable={false}
        />
      </div>




      {
        currentTab === "Dues" && <Dues propertyId={propertyId} />
      }
      {
        currentTab === "Add Income" && <Financials propertyId={propertyId} />
      }

      {
        currentTab === "Monthly Summary" && <MonthlyTransactionTable currentUser={currentUser.data as TUser} />
      }
    </main>
  );
}
