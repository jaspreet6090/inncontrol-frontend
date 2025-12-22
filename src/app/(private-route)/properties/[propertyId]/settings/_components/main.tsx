"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2Icon, NotebookPenIcon, QrCode, UserIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import PropertySettings from "./property-settings";
import AggreementSettings from "./aggreement-settings";
import ProfileSettings from "./profile-settings";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BedsQR from "./beds-qr/main";
import { FaPeopleGroup } from "react-icons/fa6";
import Roles from "./roles";

const tabs = [
  {
    label: "Account",
    value: "account",
    icon: <UserIcon className="size-4!" />,
  },
  {
    label: "Property",
    value: "property",
    icon: <Building2Icon className="size-4!" />,
  },
  {
    label: "Roles",
    value: "roles",
    icon: <FaPeopleGroup className="size-4!" />,
  },
  {
    label: "Aggreement",
    value: "aggreement",
    icon: <NotebookPenIcon className="size-4!" />,
  },
  {
    label: "Beds QR",
    value: "beds-qr",
    icon: <QrCode className="size-4!" />,
  },
]

export default function Main() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState("account");
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) {
      setValue(tab as string);
    }
  }, [searchParams]);

  return (
    <main className="container pb-16 pt-10 grid grid-cols-1">
      <div className="section-style">
        <h2>Settings</h2>

        <Select value={value} onValueChange={(val) => {
          setValue(val);
          router.push(`/settings?tab=${val}`);
        }}>
          <SelectTrigger className="w-full md:w-1/2 mt-4 sm:hidden">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            {tabs.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.icon}
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>


        <Tabs
          value={value}
          onValueChange={(val) => {
            setValue(val);
            // router.push(`/settings?tab=${val}`);
          }}
        >
          <TabsList className="w-full mt-4 space-x-2 bg-transparent hidden sm:flex">
            {
              tabs.map((item) => (
                <TabsTrigger
                  className="data-[state=active]:bg-accent-foreground data-[state=active]:text-accent h-10 px-4"
                  key={item.value}
                  onClick={() => {
                    //add query to the url
                    // setValue(item.value);
                    router.push(`settings?tab=${item.value}`);
                  }}
                  value={item.value}
                >
                  {item.icon}
                  {item.label}
                </TabsTrigger>
              ))}
          </TabsList>
          <TabsContent value="account">
            <ProfileSettings />
          </TabsContent>
          <TabsContent value="property">
            <PropertySettings />
          </TabsContent>
          <TabsContent value="aggreement">
            <AggreementSettings />
          </TabsContent>
          <TabsContent value="beds-qr">
            <BedsQR />
          </TabsContent>
          <TabsContent value="roles">
            <Roles />
          </TabsContent>
        </Tabs>


      </div>
    </main>
  );
}
