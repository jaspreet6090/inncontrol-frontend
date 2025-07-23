import { QRCodeDialog } from "@/components/global/qr-code";
import { Button } from "@/components/ui/button";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { ExternalLink, Link as LinkIcon, QrCode } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

type TBed = {
    _id: string;
    floorName: string;
    roomNumber: string;
    bedNumber: string;
}

const columnHelper = createColumnHelper<TBed>();


export function bedsColumn(propertyId: string, propertyName: string,) {


    return [
        columnHelper.accessor("floorName", {
            header: "Floor Name",
            cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("roomNumber", {
            header: "Room No.",
            cell: (info) => info.getValue(),
        }),
        columnHelper.accessor("bedNumber", {
            header: "Bed No.",
            cell: (info) => <p className="font-semibold">{info.getValue()}</p>,
        }),
        columnHelper.display({
            id: "actions",
            header: "Actions",
            cell: (info) => {
                const URL = `${process.env.NEXT_PUBLIC_HOSTED_URL}/${propertyId}/bed-info/${info.row.original._id}`
                const { floorName, roomNumber, bedNumber } = info.row.original
                const downloadName = `${floorName}_${roomNumber}_${bedNumber}.png`
                return (
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" asChild>
                            <Link href={URL} target="_blank" rel="noopener noreferrer" aria-label="Open external link">
                                <ExternalLink className="w-4 h-4" />
                            </Link>
                        </Button>
                        <Button variant={"ghost"} onClick={() => {
                            navigator.clipboard.writeText(URL)
                            toast.success("Copied to clipboard", { id: "copy-link" })
                        }}><LinkIcon /></Button>


                        <QRCodeDialog url={URL} heading={propertyName} downloadName={downloadName}>

                            <Button variant={"ghost"}><QrCode /></Button>
                        </QRCodeDialog>

                    </div>
                )
            },
        })
    ] as ColumnDef<TBed>[]
}