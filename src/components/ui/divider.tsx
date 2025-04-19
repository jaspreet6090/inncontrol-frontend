import { cn } from "@/lib/utils";

export default function Divider({className}:{className?:string}) {
    return <div className={cn("border-t m-4 col-span-full", className)} />
}