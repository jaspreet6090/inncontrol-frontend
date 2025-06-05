import { useEffect } from "react";
import useGetGuest from "../_hooks/use-get-guest";
import { useGuestStore } from "../_hooks/use-guest-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import RequiredStar from "@/components/ui/required-star";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { Upload } from "lucide-react";
import { useUpdateVerificationDocuments } from "../_hooks/use-update-verfication-documents";

export default function DocumentForm({ guestId }: { guestId: string }) {
  const { guestData, updateGuest } = useGuestStore();
  const { data: guest } = useGetGuest(guestId);
  const useUpdateDocuments = useUpdateVerificationDocuments();

  // Set initial data from guest to store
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
    if (guest) {
      setDataToStore();
    }
  }, [guest,setDataToStore]);

  const documentField = [
    {
      label: "Govt. ID Front Side",
      id: "idFrontImageFile",
      required: true,
      src: guestData.idFrontImageFile.url,
    },
    {
      label: "Govt. ID Back Side",
      id: "idBackImageFile",
      required: true,
      src: guestData.idBackImageFile.url,
    },
  ];

  return (
    <div>
      <h3>Verification Documents</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (useUpdateDocuments.isPending) return;
          useUpdateDocuments.mutate(guestId);
        }}
        className="  border-t my-4 py-4"
      >
        <h4 className="col-span-full mb-4">1. Upload Government ID</h4>
        <div className="grid  md:grid-cols-2 gap-8">
          {documentField.map((field) => (
            <div key={field.id}>
              <Label className="mb-4 ">
                {field.label} {field.required && <RequiredStar />}
              </Label>
              {/* Button to trigger file input */}
              <Button
                type="button"
                className="mb-4 w-full font-semibold"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(field.id)?.click();
                }}
              >
                <Upload /> {field.src ? `Update ${field.label}` : "Upload File"}
              </Button>
              {/* Hidden file input */}
              <Input
                className="hidden"
                id={field.id}
                type="file"
                onChange={(e) => {
                  if (e.target.files) {
                    updateGuest({
                      [field.id]: {
                        url: URL.createObjectURL(e.target.files[0]),
                        file: e.target.files[0],
                      },
                    });
                  }
                }}
              />

              {/* Display the uploaded image or placeholder text */}
              <div className="border-2 rounded-lg border-dashed h-72 lg:h-96 w-full relative">
                {field.src ? (
                  <Image
                    src={field.src}
                    alt={field.label}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-lg"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-muted-foreground">
                      No file uploaded
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="">
          <h4 className="col-span-full mb-4 mt-8">2. Upload Agreement</h4>
          <div className="grid  md:grid-cols-2 gap-8">
            <div key={"agreementFile"}>
              <Label className="mb-4 ">
                Rent Agreement <RequiredStar />
              </Label>
              {/* Button to trigger file input */}
              <Button
                type="button"
                className="mb-4 w-full font-semibold"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("agreementFile")?.click();
                }}
              >
                <Upload />{" "}
                {guestData.agreementFile.url ? "Update Agreement File" : "Upload Agreement File"}
              </Button>
              {/* Hidden file input */}
              <Input
                className="hidden"
                id={"agreementFile"}
                type="file"
                onChange={(e) => {
                  if (e.target.files) {
                    updateGuest({
                      agreementFile: {
                        url: URL.createObjectURL(e.target.files[0]),
                        file: e.target.files[0],
                      },
                    });
                  }
                }}
              />

              {/* Display the uploaded image or placeholder text */}
              <div className="border-2 rounded-lg border-dashed h-72 lg:h-96 w-full relative">
                {guestData.agreementFile.url ? (
                  <Image
                    src={guestData.agreementFile.url}
                    alt={"Agreement"}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-lg"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-muted-foreground">
                      No file uploaded
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-full grid sm:grid-cols-2 gap-8 border-t mt-8 py-4">
          {/* Reset Button */}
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

          {/* Save Button */}
          <Button
            title="Save"
            disabled={useUpdateDocuments.isPending}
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
