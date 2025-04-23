import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useRoomStore } from "./room-store";

const validator = z
  .object({
    floorId: z.string(),
    propertyId: z.string(),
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
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TRoom) => {
      const validatedData = await validator.parseAsync(data);

      const res = await request<ApiResponse<{ room: TRoom; bed: TBed[] }>>({
        url: `/add/room`,
        method: "POST",
        data: validatedData,
      });

      return res.data;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: (data) => {
      toast.dismiss();
      toast.success("Room added successfully");
      queryClient.refetchQueries({ queryKey: ["floor", data.room.floorId] });
      queryClient.refetchQueries({ queryKey: ["rooms", data.room.floorId] });
      useRoomStore.setState((state) => ({
        ...state,
        room: {
          rentType: "shared",
          floorId: data.room.floorId,
          propertyId: data.room.propertyId,
        } as TRoom,
      }));
      setOpen(false);
    },

    onError: (error, _, id) => {
      console.log(error);
      toast.error(parseError(error), { id });
    },
  });
}
