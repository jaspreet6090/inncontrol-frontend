import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function CheckAuthUsingPhoneNumber({ userPhoneNumber, setIsVerified }: { userPhoneNumber: string, setIsVerified: React.Dispatch<React.SetStateAction<boolean>> }) {
    const [dialogData, setDialogData] = useState<{
        phoneNumber: string;
        open: boolean;
        error?: string;
    }>({
        phoneNumber: userPhoneNumber,
        open: true, // open dialog on mount
    });

    const [enteredDigits, setEnteredDigits] = useState("");


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const lastFour = dialogData.phoneNumber.slice(-4);
        if (enteredDigits === lastFour) {
            // ✅ Verification success
            setDialogData((prev) => ({ ...prev, open: false, error: undefined }));
            setIsVerified(true);
            console.log("Verification successful");
        } else {
            // ❌ Verification failed
            setDialogData((prev) => ({
                ...prev,
                error: "The last 4 digits do not match.",
            }));
        }
    };

    return (
        <Dialog open={dialogData.open} onOpenChange={(open) => setDialogData((prev) => ({ ...prev, open }))}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Verify Tenant Identity</DialogTitle>
                    <DialogDescription>
                        Enter your phone number&apos;s last 4 digits to verify your identity.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        placeholder="Enter last 4 digits"
                        maxLength={4}
                        value={enteredDigits}
                        onChange={(e) => setEnteredDigits(e.target.value.replace(/\D/g, ""))} // numbers only
                    />
                    {dialogData.error && (
                        <p className="text-sm text-red-500">{dialogData.error}</p>
                    )}
                    <Button type="submit" className="w-full">
                        Verify
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
