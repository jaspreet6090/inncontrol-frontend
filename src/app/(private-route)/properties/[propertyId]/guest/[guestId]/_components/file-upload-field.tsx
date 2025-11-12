// components/FileUploadField.tsx

import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import Image from "next/image";
import { Upload } from "lucide-react";

interface Props {
    id: string;
    label: string;
    required?: boolean;
    fileUrl?: string;
    accept?: string;
    onChange: (file: File) => void;
    isPdf?: boolean;
}

export default function FileUploadField({
    id,
    label,
    required = false,
    fileUrl,
    accept = "image/jpg,image/jpeg,image/png,application/pdf",
    onChange,
    isPdf = false,
}: Props) {
    return (
        <div>
            <Label className="mb-4 block">
                {label} {required && <span className="text-red-500">*</span>}
            </Label>

            <Button
                type="button"
                className="mb-4 w-full font-semibold"
                onClick={() => document.getElementById(id)?.click()}
            >
                <Upload className="mr-2" />
                {fileUrl ? `Update ${label}` : `Upload ${label}`}
            </Button>

            <Input
                id={id}
                type="file"
                className="hidden"
                accept={accept}
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 2 * 1024 * 1024) {
                        toast.error("File size exceeds 2MB", { id: "file-size-error" });
                        return;
                    }
                    onChange(file);
                }}
            />

            <div className="border-2 rounded-lg border-dashed h-72 lg:h-96 w-full relative">
                {fileUrl ? (
                    isPdf ? (
                        <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="h-full w-full flex items-center justify-center"
                        >
                            <div className="flex flex-col items-center justify-center bg-accent h-full w-full">
                                <Upload className="size-12 text-muted-foreground" />
                                <span className="text-sm font-medium text-primary mt-2">

                                    {label} <span className="text-xs text-muted-foreground">(PDF)</span>
                                </span>
                                <span className="text-sm font-medium text-primary mt-2">
                                    View File
                                </span>
                            </div>
                        </a>
                    ) : (
                        <Image
                            src={fileUrl}
                            alt={label}
                            layout="fill"
                            objectFit="cover"
                            className="rounded-lg"
                        />
                    )
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-sm text-muted-foreground">No file uploaded</p>
                    </div>
                )}
            </div>
        </div>
    );
}
