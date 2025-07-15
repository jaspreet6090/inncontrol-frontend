"use client";

import React, { useRef } from "react";
import QRCode from "react-qr-code";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import html2canvas from "html2canvas-pro";
import parseError from "@/helpers/parse-error";
import { Download, Link } from "lucide-react";
import useGetProperty from "../../(property-layout)/properties/_hooks/use-get-property";

type QRCodeDialogProps = {
    value: string;
    propertyId: string
};

export default function QRCodeDialog({ value,propertyId }: QRCodeDialogProps) {
    const hiddenRef = useRef<HTMLDivElement>(null); 
   const {data: propertyData} = useGetProperty(propertyId)

    const handleDownload = async () => {
        if (!hiddenRef.current) return;

        try {
            const canvas = await html2canvas(hiddenRef.current, {
                useCORS: true,
                backgroundColor: "#ffffff", // ensure white background
            });
            const link = document.createElement("a");
            link.href = canvas.toDataURL("image/png");
            link.download = "qrcode.png";
            link.click();
        } catch (error) {
            toast.error(parseError(error), { id: "download-qr" });
        }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            toast.success("QR value copied to clipboard");
        } catch {
            toast.error("Failed to copy QR value");
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant={"outline"}> <Download /> Download QR </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm text-center">
                <DialogHeader>
                    <DialogTitle>Scan this QR Code</DialogTitle>
                </DialogHeader>

                <div className="relative">
                    {/* Visible QR section */}
                    <div  className="flex flex-col items-center justify-center p-4 bg-background rounded space-y-4">
                        <h2>{propertyData?.property.name} Menu</h2>
                        <QRCode value={value} className="border h-40 w-40 lg:h-60 lg:w-60 mx-auto" />
                        <p className="text-xs">{value}</p>
                        <p>Scan this QR code to access the mess menu</p>
                    </div>

                    {/* Hidden white background QR for consistent download */}
                    <div
                        ref={hiddenRef}
                        className="absolute -top-[9999px] left-[-9999px] p-8 bg-white text-black space-y-2 flex flex-col items-center rounded"
                    >
                        <h2>{propertyData?.property.name} Menu</h2>
                        <QRCode value={value} bgColor="#ffffff" fgColor="#000000" className="h-60 w-60" />
                        <p className="text-xs text-gray-500">{value}</p>
                        <p>Scan this QR code to access the mess menu</p>
                    </div>
                </div>


                <div className="grid grid-cols-2 gap-4 ">
                    <Button onClick={handleDownload}><Download /> Download</Button>
                    <Button onClick={handleCopy} variant="outline"><Link />Copy Link</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
