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
import { Download } from "lucide-react";

export default function DownloadInfluencersList({ propertyId }: { propertyId: string }) {
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
    const downloadFinance = useDownloadFinance(

    );

    const handleDownload = () => {
        if (downloadFinance.isPending) return;
        if (!dateRange.from || !dateRange.to) return;
        downloadFinance.mutate({
            propertyId,
            from: dateRange.from!,
            to: dateRange.to!
        });


    };

    const canDownload = !!dateRange.from && !!dateRange.to;

    return (
        <Dialog onOpenChange={(open) => !open && setDateRange({})}>
            <DialogTrigger asChild>
                <Button variant="outline" className="ml-auto ">
                    <Download /> Download
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg ">
                <DialogHeader>
                    <DialogTitle>Select Date Range</DialogTitle>
                    <DialogDescription>
                        Choose a from and to date, then click Request Statement to request the financial report.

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
                        disabled={!canDownload || downloadFinance.isPending}
                        className="mt-4"
                    >
                        {downloadFinance.isPending ? "Requesting..." : "Request Statement"}
                    </Button>
                </DialogClose>
            </DialogContent>
        </Dialog>
    );
}