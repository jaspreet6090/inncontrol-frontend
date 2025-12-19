import { Button } from "@/components/ui/button";
import useGetAllAssignedWardans from "../_hooks/use-get-all-assign-wardans";
import PermissionsDrawer from "../permissions";
import { DeleteWardanDialog } from "./delete-wardan";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

export default function GetAllAssignWardan() {
    const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
    const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetAllAssignedWardans();
    if (isLoading) {
        return <div className="h-60 flex justify-between items-center w-full"><p className="inline-block mx-auto animate-pulse 
        ">Loading...</p></div>;
    }

    if (isError) {
        return <div className="h-60 flex justify-between items-center w-full"><p className="inline-block mx-auto animate-pulse  text-red-500">Error loading wardans.</p></div>;
    }

    const allData = data?.pages.flatMap((page) => page.data) ?? [];

    // if (allData.length === 0) {
    //     return <div className="h-60 flex justify-between items-center w-full"><p className="inline-block mx-auto">No wardans found.</p></div>;
    // }


    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-8">
            {
                allData.length > 0 ? allData.map((wardan) => (
                    <div key={wardan._id} className="p-4 border rounded-lg flex flex-col gap-2">
                        <h4 className="text-lg font-semibold">{wardan.name}</h4>
                        <p className="text-sm text-muted-foreground">Email: {wardan.email}</p>
                        <p className="text-sm text-muted-foreground">Phone: {wardan.phoneNumber}</p>
                        <p className="text-sm text-muted-foreground">Status: {wardan.status}</p>
                        <p className="text-sm text-muted-foreground">Created At: {new Date(wardan.createdAt).toLocaleDateString()}</p>
                        <div className="grid grid-cols-2 gap-2">
                            <PermissionsDrawer wardanId={wardan._id} permissions={wardan.propertyPermissions[propertyId]} />
                            <DeleteWardanDialog wardanId={wardan._id} />
                        </div>
                    </div>
                )) : <div className="h-60 flex justify-between items-center w-full"><p className="inline-block mx-auto">No wardans found.</p></div>
            }

            <div className="col-span-full">
                {hasNextPage && (
                    <Button
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="mx-auto block"
                    >
                        {isFetchingNextPage ? "Loading more..." : "Load More"}
                    </Button>
                )}
            </div>
        </div>
    );
}