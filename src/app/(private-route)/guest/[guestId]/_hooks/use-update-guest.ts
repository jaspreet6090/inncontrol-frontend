import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TGuestData, useGuestStore } from "./use-guest-store";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { handleDateAdjustment } from "@/helpers/date-adjustment";

const validator = z.object({
  name: z.string().min(3).optional(),
  phoneNumber: z.string().min(10).optional(),
  bloodGroup: z.string().min(2).optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  dateOfBirth: z.date().optional(),
  tenantType: z.enum(["Student", "Working", "Other"]).optional(),
  courseYear: z.string().optional(),
  officeOrCollegeName: z.string().min(1).optional(),
  instituteId: z.string().min(1).optional(),
  govtIdNumber: z.string().min(1).optional(),
  permanentAddress: z.string().min(1).optional(),
  currentAddress: z.string().min(1).optional(),
  nationality: z.string().min(1).optional(),
  motherTongue: z.string().min(1).optional(),
  guardianDetails: z
    .object({
      fatherName: z.string().optional(),
      fatherContact: z.string().optional(),
      motherName: z.string().optional(),
      localGuardianName: z.string().optional(),
      localGuardianPhone: z.string().optional(),
      localGuardianAddress: z.string().optional(),
    })
    .optional(),
});

export const useUpdateProfile = (userId: string,setEditable: React.Dispatch<React.SetStateAction<boolean>>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TGuestData) => {
      console.log(data);
      const validatedData = await validator.parseAsync(data);

      if (validatedData.dateOfBirth) {
        validatedData.dateOfBirth = handleDateAdjustment(
          validatedData.dateOfBirth
        );
      }

      await request({
        method: "PATCH",
        url: `profile/update`,
        params: {
          userId,
        },
        data: validatedData,
      });
    },
    onMutate: () => toast.loading("Please wait..."),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Update Guest Details Succesfully");
      queryClient.refetchQueries({ queryKey: ["guest"] });
      setEditable(false);
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
};

export const useUpdateProfileImage = () => {
  const queryClient = useQueryClient();
  const file = useGuestStore.getState().guestData.profileImage.file;
  const formData = new FormData();
  if (file) {
    formData.append("image", file);
  }
  return useMutation({
    mutationFn: async (userId: string) => {
      return await request({
        method: "POST",
        url: `profile/upload/${userId}`,
        data: formData,
      });
    },
    onMutate: () => toast.loading("Please  wait..."),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Profile Image Updated Successfully");
      queryClient.refetchQueries({ queryKey: ["guest"] });
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
      useGuestStore.getState().resetGuest();
    },
  });
};
