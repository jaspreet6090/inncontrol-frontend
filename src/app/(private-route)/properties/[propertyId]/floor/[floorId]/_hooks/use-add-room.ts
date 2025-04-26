import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useRoomStore } from "./room-store";

const validator = z
  .object({
    roomNumber: z.string(),
    totalBeds: z.number(),
    rentType: z.enum(["shared", "private"]),
    sharedRentPerBed: z.number().optional(),
    privateRoomRent: z.number().optional(),
    amenities: z.array(z.string()),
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

export default function useAddRoom(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>,
  floorId: string,
  propertyId: string
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const validatedData = await validator.parseAsync(useRoomStore.getState().room);

      const res = await request<ApiResponse<{ room: TRoom; bed: TBed[] }>>({
        url: `/add/room`,
        method: "POST",
        data: {
          ...validatedData,
          floorId,
          propertyId,
        },
      });

      return res.data;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: (data) => {
      toast.dismiss();
      toast.success("Room added successfully");
      queryClient.refetchQueries({ queryKey: ["floor", data.room.floorId] });
      queryClient.refetchQueries({ queryKey: ["rooms", data.room.floorId] });
      useRoomStore.getState().reset();
      setOpen(false);
    },

    onError: (error, _, id) => {
      console.log(error);
      toast.error(parseError(error), { id });
    },
  });
}
