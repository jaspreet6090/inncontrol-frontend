"use client";

import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-get-current-user";
import { useAuthStore } from "@/stores/auth-store";

export default function Dashboard() {
    const currentUser = useCurrentUser()
    return (
        <div className="flex flex-col gap-4 justify-center items-center py-24 ">
            Logged in as 
            <p className="font-bold text-blue-600"> {currentUser.data?.email}</p>

            <Button onClick={() => useAuthStore.getState().logout()}>Logout</Button>
        </div>
    );
}