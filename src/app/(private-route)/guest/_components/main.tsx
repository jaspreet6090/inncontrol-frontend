import AllGuest from "./all-guest";
import GuestTable from "./guest-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Main() {
  return (
    <main className="container pb-16 pt-8">
      <div className="section-style">
        <h2>Guest</h2>

        <div className="grid sm:grid-cols-2 mt-4  lg:grid-cols-4 gap-8">
          {new Array(4).fill(0).map((_, index) => (
            <div className="p-4 border rounded-lg h-72" key={index}></div>
          ))}
        </div>
      </div>

      <Tabs defaultValue="guest-table" className="mt-8">
        <TabsList className="h-16 p-2 border bg-background w-full md:w-[40%] space-x-4">
          <TabsTrigger
            value="guest-table"
            className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background "
          >
            Active Guests
          </TabsTrigger>
          <TabsTrigger
            value="all-guests"
            className="p-4 text-base font-semibold  data-[state=active]:bg-foreground data-[state=active]:text-background dark:data-[state=active]:bg-foreground dark:data-[state=active]:text-background"
          >
            All Guests
          </TabsTrigger>
        </TabsList>
        <TabsContent value="guest-table" className="mt-4">
          <GuestTable />
        </TabsContent>
        <TabsContent value="all-guests" className="mt-4">
          <AllGuest />
        </TabsContent>
      </Tabs>
    </main>
  );
}
