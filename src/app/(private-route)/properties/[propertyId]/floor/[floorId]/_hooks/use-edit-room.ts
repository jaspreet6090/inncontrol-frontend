import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useRoomStore } from "./room-store";

//   'rentType',
//  'amenities',
//  'isActive',
//  'roomNumber'

const validator = z
  .object({
    roomNumber: z.string(),
    rentType: z.enum(["shared", "private"]),
    amenities: z.array(z.string()),
    isActive: z.boolean(),
    sharedRentPerBed: z.number().optional(),
    privateRoomRent: z.number().optional(),
  })
  .refine((data) => {
    if (data.rentType === "shared") {
      //clear privateRoomRent
      data.privateRoomRent = undefined;
      return data.sharedRentPerBed !== undefined;
    } else {
      //clear sharedRentPerBed
      data.sharedRentPerBed = undefined;
      return data.privateRoomRent !== undefined;
    }
  });

export default function useEditRoom(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>,
  roomId: string,
  propertyId: string
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const validatedData = await validator.parseAsync(
        useRoomStore.getState().room
      );

      return await request({
        url: `/rooms/${roomId}`,
        method: "PATCH",
        data: {
          ...validatedData,
          propertyId,
        },
      });
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Room updated successfully");
      queryClient.refetchQueries({ queryKey: ["floor"] });
      queryClient.refetchQueries({ queryKey: ["rooms"] });
      useRoomStore.getState().reset();
      setOpen(false);
    },

    onError: (error, _, id) => {
      console.log(error);

      toast.error(parseError(error), { id });
    },
  });
}
