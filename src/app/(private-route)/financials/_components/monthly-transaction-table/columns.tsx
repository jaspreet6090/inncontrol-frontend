import { Badge } from "@/components/ui/badge";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { format } from "date-fns";
import Link from "next/link";

const columnHelper = createColumnHelper<TTransaction>();

export const Icons = {
    "rent": '🏠', "mess": '🍴', "penalty": '🚫', "adjustment": '🎚', "security": '👮'
}

export const Colunmns = (showGuestDetails: boolean)  => {
    const symbol = useUserCurrencySymbol()

    return [
        columnHelper.accessor("date", {
            header: "Date",
            cell: (info) => {
                return <p>{format(info.getValue() ?? "", "PP")}</p>
            },
        }),
        columnHelper.accessor("guestName", {
            header: "Guest Name",
            cell: (info) => <Link href={`/guest/${info.row.original.guestId}`} className="text-blue-600 hover:underline font-semibold"><span className="capitalize">{info.getValue() ?? "N/A"}</span></Link>,
        }),
        ...showGuestDetails ? [
            columnHelper.accessor("floorName", {
                header: "Floor Name",
                cell: (info) => <p className="capitalize">{info.getValue() ?? "N/A"}</p>,
            }),
            columnHelper.accessor("roomNumber", {
                header: "Room No.",
                cell: (info) => <p className="capitalize">{info.getValue() ?? "N/A"}</p>,
            }),

            columnHelper.accessor("bedNumber", {
                header: "Bed No.",
                cell: (info) => <p className="capitalize">{info.getValue() ?? "N/A"}</p>,
            }),
        ] : [],
        columnHelper.accessor("amount", {
            header: "Amount",
            cell: (info) => <p className="font-semibold h-10 ">{symbol} {info.getValue().toFixed(2)}</p>,
        }),

        columnHelper.accessor("type", {
            header: "Type",
            cell: (info) => <Badge variant={"secondary"} className="capitalize text-sm" >
                {Icons[info.getValue()]} {info.getValue() ?? "N/A"}</Badge>,
        }),
        columnHelper.accessor("note", {
            header: "Note",
            cell: (info) => <p className="capitalize">{info.getValue() ?? "N/A"}</p>,
        }),
        columnHelper.accessor("method", {
            header: "Method",
            cell: (info) => <p className="capitalize">{info.getValue() ?? "N/A"}</p>,
        }),

    ] as ColumnDef<TTransaction>[];
}