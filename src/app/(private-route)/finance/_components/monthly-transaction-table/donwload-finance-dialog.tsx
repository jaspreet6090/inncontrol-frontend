import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import useDownloadFinance from "../../_hooks/use-download-finance";
import { toast } from "sonner";
import { Download } from "lucide-react";

export default function DownloadInfluencersList({ propertyId }: { propertyId: string }) {
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
    const { data, isFetching, refetch } = useDownloadFinance(
        propertyId,
        dateRange.from!,
        dateRange.to!
    );

    const handleDownload = async () => {
        await refetch();
        if (data) {
            toast.success("Download started!", { id: "download-finance" });
            // if API returns CSV string -> create file download
            const blob = new Blob([data], { type: "text/csv;charset=utf-8;" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `finance-report-${dateRange.from?.toISOString().split("T")[0]}-to-${dateRange.to?.toISOString().split("T")[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } else {
            toast.error("No data available for the selected date range.", { id: "download-finance" });
        }
    };

    const canDownload = !!dateRange.from && !!dateRange.to;

    return (
        <Dialog onOpenChange={(open) => !open && setDateRange({})}>
            <DialogTrigger asChild>
                <Button variant="outline" className="ml-auto block">
                    <Download /> Download
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg ">
                <DialogHeader>
                    <DialogTitle>Select Date Range</DialogTitle>
                    <DialogDescription>
                        Choose a from and to date, then download the financial report.

                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-4 py-4">
                    <div className="flex flex-col space-y-1">
                        <Label>From</Label>
                        <DatePicker
                            onDateChange={(date) =>
                                setDateRange({ from: date, to: undefined })
                            }
                            initialDate={dateRange?.from ?? undefined}
                        />
                    </div>
                    <div className="flex flex-col space-y-1">
                        <Label>To</Label>
                        <DatePicker
                            isDisabled={!dateRange.from}
                            onDateChange={(date) =>
                                setDateRange({ from: dateRange?.from, to: date })
                            }
                            initialDate={dateRange?.to ?? undefined}
                        />
                    </div>
                </div>
                <span className="text-sm text-red-600 font-medium">
                    {" "}
                    {!dateRange.from && "Please select a from date."}
                    {dateRange.from && !dateRange.to && "Please select a to date."}
                </span>
                <DialogClose asChild>
                    <Button
                        onClick={handleDownload}
                        disabled={!canDownload || isFetching}
                        className="mt-4"
                    >
                        {isFetching ? "Fetching..." : "Download"}
                    </Button>
                </DialogClose>
            </DialogContent>
        </Dialog>
    );
}