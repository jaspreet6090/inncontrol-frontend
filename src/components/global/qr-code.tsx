"use client";

import React, { useRef } from "react";
import QRCode from "react-qr-code";
import html2canvas from "html2canvas-pro";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

type QRCodeDialogProps = {
    url: string;
    heading?: string;
    className?: string;
    children: React.ReactNode;
    downloadName?: string
};

export function QRCodeDialog({ url, heading = "Scan QR Code", className, children,downloadName = "qr-code.png" }: QRCodeDialogProps) {
    const qrRef = useRef<HTMLDivElement>(null);

    const handleDownload = async () => {
        if (!qrRef.current) return;

        const canvas = await html2canvas(qrRef.current, {
            backgroundColor: "#ffffff", // ensure white background
        });

        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = downloadName;
        link.click();
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className={cn("sm:max-w-[50%] max-w-[95%] bg-white text-black ", className)}>
                <div ref={qrRef} className="flex flex-col items-center  justify-centergap-4 p-4 text-center bg-white">
                    <h2 className="text-xl font-semibold">{heading}</h2>
                    <div

                        className=" p-4 rounded-md"
                    >
                        <QRCode value={url} bgColor="#ffffff" fgColor="#000000" />


                    </div>
                    <p>Scan this QR code using your phone</p>

                </div>
                <Button onClick={handleDownload} className="gap-2 w-fit mx-auto dark:invert ">
                    <Download className="w-4 h-4 " />
                    Download QR
                </Button>
            </DialogContent>
        </Dialog>
    );
}
