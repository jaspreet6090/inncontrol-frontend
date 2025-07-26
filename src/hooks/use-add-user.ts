// "use client";
// import request from "@/helpers/request";
// import { useMutation } from "@tanstack/react-query";
// import { toast } from "sonner";
// import parseError from "@/helpers/parse-error";
// import { z } from "zod";
// import {
//   TenantStore,
//   useAddTenantStore,
// } from "@/app/(private-route)/properties/[propertyId]/floor/[floorId]/room/[roomId]/_hooks/add-tenant-store";

// interface TData {
//   name: string;
//   email: string;
// }

// const validator = z.object({
//   name: z.string().min(3),
//   email: z.string().email(),
// });

// export const useAddUser = (
//   setStep: React.Dispatch<
//     React.SetStateAction<"search" | "user-not-found" | "user-found">
//   >
// ) => {
//   return useMutation({
//     mutationFn: async (data: TData) => {
//       const validatedData = await validator.parseAsync(data);
//       const res = await request<ApiResponse<TUser>>({
//         url: `user/create`,
//         method: "POST",
//         data: validatedData,
//       });
//       return res;
//     },
//     onMutate: () => toast.loading("Please wait"),
//     onSuccess: (data) => {
//       toast.dismiss();
//       toast.success("User added successfully");
//       if (data.success) {
//         useAddTenantStore.getState().setTenant({
//           name: data.data.name,
//           email: data.data.email,
//           userId: data.data._id,
//         } as TenantStore);
//         setStep("user-found");
//       }
//     },
//     onError: (error) => {
//       toast.error(parseError(error));
//     },
//   });
// };
