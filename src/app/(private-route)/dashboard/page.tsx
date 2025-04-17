"use client";

import { useLogout } from "@/app/(auth-route)/_hooks/use-logout";
import Loader from "@/components/global/loader";
import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

export default function Dashboard() {
  const currentUser = useGetCurrentUser();
  

  return (
    <main className=" container pb-16 pt-8">
      <div className="bg-background p-4 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
        
      </div>
    </main>
  );
}
