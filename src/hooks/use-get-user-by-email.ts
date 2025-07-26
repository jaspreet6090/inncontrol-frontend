// import { useMutation } from "@tanstack/react-query";
// import request from "@/helpers/request";
// import parseError from "@/helpers/parse-error";
// import { toast } from "sonner";
// import {
//   TenantStore,
//   useAddTenantStore,
// } from "@/app/(private-route)/properties/[propertyId]/floor/[floorId]/room/[roomId]/_hooks/add-tenant-store";

// export const useLazyGetUserByEmail = (
//   setStep: React.Dispatch<
//     React.SetStateAction<"search" | "user-not-found" | "user-found">
//   >
// ) => {
//   return useMutation({
//     mutationFn: async (email: string): Promise<ApiResponse<TUser>> => {
//       const res = await request<ApiResponse<TUser>>({
//         url: `/search/user`,
//         method: "GET",
//         params: { email },
//       });
//       return res;
//     },
//     onMutate: () => toast.loading("Please wait"),
//     onSuccess: (res) => {
//       toast.dismiss();
//       if (res.success) {
//         toast.success("User details fetched successfully");
//         useAddTenantStore.getState().setTenant({
//           name: res.data.name,
//           email: res.data.email,
//           userId: res.data._id,
//         } as TenantStore);
//         setStep("user-found");
//       } else {
//         toast.info("User not found", {
//           description: "Add a new user",
//         });
//         setStep("user-not-found");
//       }
//     },
//     onError: (error, _, id) => toast.error(parseError(error), { id }),
//   });
// };
