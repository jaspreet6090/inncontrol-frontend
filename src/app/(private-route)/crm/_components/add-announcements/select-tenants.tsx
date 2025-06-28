"use client";

import { useCRMStore } from "../../_store/use-crm-store";
import useGetActiveTenants from "../../_hooks/use-get-active-tenants";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function SelectTenantsStep({
  propertyId,
  search,
}: {
  propertyId: string;
  search: string;
}) {
  const { announcement, setAnnouncement } = useCRMStore();

  const {
    data: activeTenants,
    isLoading: isLoadingActiveTenants,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useGetActiveTenants(propertyId, search);

  const allTenants = activeTenants?.pages.flatMap((page) => page.data) ?? [];
  const selectedIds = announcement.recipientIds ?? [];

  const isAllChecked =
    allTenants.length > 0 && selectedIds.length === allTenants.length;

  const handleToggleAll = (checked: boolean) => {
    if (checked) {
      setAnnouncement({
        ...announcement,
        recipientType: "selected",
        recipientIds: allTenants.map((t) => t._id),
      });
    } else {
      setAnnouncement({
        ...announcement,
        recipientType: "selected",
        recipientIds: [],
      });
    }
  };

  const handleToggleTenant = (tenantId: string, checked: boolean) => {
    let updatedIds: string[];

    if (checked) {
      updatedIds = [...selectedIds, tenantId];
    } else {
      updatedIds = selectedIds.filter((id) => id !== tenantId);
    }

    setAnnouncement({
      ...announcement,
      recipientType: "selected",
      recipientIds: updatedIds,
    });
  };

  return (
    <form>
      {isLoadingActiveTenants ? (
        <div className="flex justify-center items-center h-52">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 mt-2 ">
          {/* All Tenants Toggle */}
          <Label
            htmlFor="all-tenants"
            className="flex items-center gap-4 border-b pb-4"
          >
            <Checkbox
              id="all-tenants"
              checked={isAllChecked}
              onCheckedChange={(checked) => handleToggleAll(Boolean(checked))}
            />
            <p>All Tenants</p>
          </Label>

          {/* Individual Tenant Checkboxes */}
          {allTenants.map((tenant) => (
            <Label
              key={tenant._id}
              htmlFor={tenant._id}
              className="flex items-center gap-4 border-b pb-4"
            >
              <Checkbox
                id={tenant._id}
                checked={selectedIds.includes(tenant._id)}
                onCheckedChange={(checked) =>
                  handleToggleTenant(tenant._id, Boolean(checked))
                }
              />
              <p>
                <span className="font-semibold">{tenant.username}</span> :{" "}
                {tenant.email}
              </p>
            </Label>
          ))}
          {hasNextPage && (
              <Button
                type="button"
                variant="outline"
                className="my-2 w-fit mx-auto"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Load More"
                )}
              </Button>
            )}
        </div>
      )}
    </form>
  );
}
