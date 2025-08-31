"use client";

import { Button } from "@/components/ui/button";


import { useGetCurrentUser } from "@/hooks/use-get-current-user";

import MonthlyTransactionTable from "./monthly-transaction-table";
import { useState } from "react";
import Financials from "./financials";


export default function Main() {
  const [currentTab, setCurrentTab] = useState(0);
  const currentUser = useGetCurrentUser();
  const propertyId = currentUser.data?.propertyId ?? "";
 


  return (
    <main className=" container pb-16 pt-8 grid grid-cols-1">
      <div className="my-6">
        {
          [
            "All Finance Entries",
            "Monthly Summary",
          ].map((tab, index) => (
            <Button key={index} onClick={() => setCurrentTab(index)} variant={currentTab === index ? "default" : "outline"} size={"lg"} className=" mr-2">
              {tab}
            </Button>
          ))
        }
      </div>


    

      {
        currentTab === 0 && <Financials propertyId={propertyId} />
      }

      {
        currentTab === 1 && <MonthlyTransactionTable currentUser={currentUser.data as TUser} />
      }
    </main>
  );
}
