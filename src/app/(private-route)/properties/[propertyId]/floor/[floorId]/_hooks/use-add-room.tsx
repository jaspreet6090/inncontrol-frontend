import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

const validator = z.object({
  floorId: z.string(),
  propertyId: z.string(),
  roomNumber: z.string(),
  totalBeds: z.number(),
  rentType: z.enum(["shared", "private"]),
  sharedRentPerBed: z.number().optional(),
  privateRoomRent: z.number().optional(),
  amenities: z.array(z.string()),
}).refine((data) => {
  if (data.rentType === "shared") {
    //clear privateRoomRent
    data.privateRoomRent = undefined;
    return data.sharedRentPerBed !== undefined;
  } else {
    //clear sharedRentPerBed
    data.sharedRentPerBed = undefined;
    return data.privateRoomRent !== undefined;
  }
})

export default function useAddRoom(setOpen : React.Dispatch<React.SetStateAction<boolean>>) {
    const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TRoom) => {
      const validatedData = await validator.parseAsync(data);

      
      return request<{ message: string; room: TRoom; beds: TBed }>({
        url: `/add/room`,
        method: "POST",
        data: validatedData,
      });
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: (data : { message: string; room: TRoom, beds: TBed}) => {

      toast.dismiss();
      toast.success("Room added successfully");
      queryClient.invalidateQueries({ queryKey: ["floor", data.room.floorId] },);
      queryClient.invalidateQueries({ queryKey: ["rooms", data.room.floorId] },);
      setOpen(false);
    },

    onError: (error, _, id) => {
      console.log(error);
      toast.error(parseError(error), { id });
    },
  });
}
