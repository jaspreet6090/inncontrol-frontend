import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Page() {
    return (
        <div className="flex h-[50vh]  justify-center items-center ">
               <div className="flex flex-col gap-4">
               <h2 className="text-2xl font-bold">Go to the Sign In Page</h2>
               <Button asChild ><Link href="/sign-in" >Login</Link></Button>
               </div>
        </div>
    );
}