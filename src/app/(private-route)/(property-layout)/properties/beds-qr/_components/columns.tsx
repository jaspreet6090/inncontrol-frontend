import { QRCodeDialog } from "@/components/global/qr-code";
import { Button } from "@/components/ui/button";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { Link, QrCode } from "lucide-react";
import { toast } from "sonner";

type TBed = {
    _id: string;
    floorName: string;
    roomNumber: string;
    bedNumber: string;
}

const columnHelper = createColumnHelper<TBed>();


export function bedsColumn(propertyId: string,propertyName: string,) {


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
                        <Button variant={"ghost"} onClick={() => {
                            navigator.clipboard.writeText(URL)
                            toast.success("Copied to clipboard", { id: "copy-link" })
                        }}><Link /></Button>


                        <QRCodeDialog url={URL} heading={propertyName} downloadName={downloadName}>

                            <Button variant={"ghost"}><QrCode /></Button>
                        </QRCodeDialog>

                    </div>
                )
            },
        })
    ] as ColumnDef<TBed>[]
}