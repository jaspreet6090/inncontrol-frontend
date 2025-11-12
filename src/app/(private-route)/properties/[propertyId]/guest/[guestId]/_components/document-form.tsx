"use client";

import { useEffect } from "react";
import useGetGuest from "../_hooks/use-get-guest";
import { useGuestStore } from "../_hooks/use-guest-store";
import { useUpdateVerificationDocuments } from "../_hooks/use-update-verfication-documents";
import FileUploadField from "./file-upload-field";
import { Button } from "@/components/ui/button";

export default function DocumentForm({ guestId }: { guestId: string }) {
  const { guestData, updateGuest } = useGuestStore();
  const { data: guest } = useGetGuest(guestId);
  const useUpdateDocuments = useUpdateVerificationDocuments();

  // Set fetched guest data to local store
  const setDataToStore = () => {
    updateGuest({
      idBackImageFile: {
        url: guest?.user.verificationDocuments?.idBackImageUrl ?? "",
        file: null,
      },
      idFrontImageFile: {
        url: guest?.user.verificationDocuments?.idFrontImageUrl ?? "",
        file: null,
      },
      agreementFile: {
        url: guest?.user.verificationDocuments?.agreementUrl ?? "",
        file: null,
      },
    });
  };

  useEffect(() => {
    if (guest) setDataToStore();
  }, [guest]);

  const handleFileChange = (id: string, file: File) => {
    updateGuest({
      [id]: {
        url: URL.createObjectURL(file),
        file,
      },
    });
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Verification Documents</h3>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!useUpdateDocuments.isPending) useUpdateDocuments.mutate(guestId);
        }}
        className="border-t my-4 py-4"
      >
        <h4 className="mb-4">1. Upload Government ID</h4>
        <div className="grid md:grid-cols-2 gap-8">
          <FileUploadField
            id="idFrontImageFile"
            label="Govt. ID Front Side"
            required
            fileUrl={guestData.idFrontImageFile.url}
            onChange={(file: File) => handleFileChange("idFrontImageFile", file)}
          />

          <FileUploadField
            id="idBackImageFile"
            label="Govt. ID Back Side"
            required
            fileUrl={guestData.idBackImageFile.url}
            onChange={(file: File) => handleFileChange("idBackImageFile", file)}
          />
        </div>

        <h4 className="col-span-full mb-4 mt-8">2. Upload Agreement</h4>
        <div className="grid md:grid-cols-2 gap-8">
          <FileUploadField
            id="agreementFile"
            label="Rent Agreement"
            required
            isPdf
            accept="application/pdf"
            fileUrl={guestData.agreementFile.url}
            onChange={(file: File) => handleFileChange("agreementFile", file)}
          />
        </div>

        <div className="col-span-full grid sm:grid-cols-2 gap-8 border-t mt-8 py-4">
          <Button
            title="Reset"
            className="h-10 text-base order-2 sm:order-1"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              setDataToStore();
            }}
          >
            Reset
          </Button>

          <Button
            title="Save"
            disabled={useUpdateDocuments.isPending }
            className="h-10 text-base sm:order-2"
            type="submit"
          >
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
