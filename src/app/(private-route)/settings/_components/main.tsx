import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2Icon, LockIcon, UserIcon } from "lucide-react";

export default function Main() {
  return (
    <main className="container pb-16 pt-10">
      <div className="section-style">
        <h2>Settings</h2>
        <Tabs defaultValue="account">
          <TabsList className="w-full sm:w-1/2 mt-4">
            {[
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
            ].map((item) => (
              <TabsTrigger
                className="data-[state=active]:bg-accent-foreground data-[state=active]:text-accent h-10 px-4"
                key={item.value}
                value={item.value}
              >
                {item.icon}
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="account">
            <div className="mt-4">
              <h3>Account Settings</h3>
            </div>
          </TabsContent>
          <TabsContent value="property">
            <div className="mt-4">
              <h3>Property Settings (Coming Soon)</h3>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
