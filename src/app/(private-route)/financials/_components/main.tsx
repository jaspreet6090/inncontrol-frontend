"use client";

import { Button } from "@/components/ui/button";


import { useGetCurrentUser } from "@/hooks/use-get-current-user";

import MonthlyTransactionTable from "./monthly-transaction-table";
import { useState } from "react";
import Financials from "./financials";
import ReactSelect from "@/components/ui/react-select";


export default function Main() {
  const [currentTab, setCurrentTab] = useState(0);
  const currentUser = useGetCurrentUser();
  const propertyId = currentUser.data?.propertyId ?? "";



  return (
    <main className=" container pb-16 pt-8 grid grid-cols-1">
      <div className="my-6">
        <div className=" hidden sm:flex items-center gap-4">
          {
            [

              "Monthly Summary",
              "All Finance Entries",
            ].map((tab, index) => (
              <Button key={index} onClick={() => setCurrentTab(index)} variant={currentTab === index ? "default" : "outline"} size={"lg"} className=" mr-2">
                {tab}
              </Button>
            ))
          }
        </div>

        <ReactSelect
          options={[
            {
              value: 'Monthly Summary',
              label: "Monthly Summary",
            },
            {
              value: 'All Finance Entries',
              label: "All Finance Entries",
            },
          ].map((option) => ({
            value: option.value,
            label: option.label,
          }))}
          value={{
            value: currentTab === 0 ? "Monthly Summary" : "All Finance Entries",
            label: currentTab === 0 ? "Monthly Summary" : "All Finance Entries",
          }}
          onChange={(e) => {
            if (!e) {
              setCurrentTab(0); // when cleared
            } else if ("value" in e) {
              setCurrentTab(e.value === "Monthly Summary" ? 0 : 1); // when selected
            }
          }}
          className="sm:hidden"
          isClearable={false}
          isSearchable={false}
        />
      </div>




      {
        currentTab === 1 && <Financials propertyId={propertyId} />
      }

      {
        currentTab === 0 && <MonthlyTransactionTable currentUser={currentUser.data as TUser} />
      }
    </main>
  );
}
