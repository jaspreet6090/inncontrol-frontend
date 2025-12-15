import parseError from "@/helpers/parse-error";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import z from "zod";

export const AddRoleSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(2, "Name must be at least 2 characters long"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits long"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

export type TAddRoleSchema = z.infer<typeof AddRoleSchema>;

export default function useAddRole(
  propertyId: string,
  setIsOpen: (open: boolean) => void
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["add-role"],
    mutationFn: (data: TAddRoleSchema) => {
      return request({
        url: `auth/warden/create`,
        method: "POST",
        data: {
          ...data,
          propertyId,
        },
      });
    },
    onMutate: () => toast.loading("Adding role...", { id: "add-role" }),
    onSuccess: () => {
      setIsOpen(false);
      toast.success("Role added successfully!", { id: "add-role" });
      queryClient.invalidateQueries({ queryKey: ["get-all-assigned-wardans"] });
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "add-role" });
    },
  });
}
