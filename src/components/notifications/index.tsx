"use client";
import { BellIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { MdMoney } from "react-icons/md";
import { Button } from "../ui/button";
import useGetNotification from "./_hooks/use-get-notifications";
import Loader from "../global/loader";
import { notificationIcons } from "@/constants/notification-types-icons";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import { useRouter } from "next/navigation";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

export default function Notifications() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const router = useRouter();

  const {
    data: notifications,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
  } = useGetNotification();
  // const notifications = new Array(10).fill(0);

  const allNotifications = notifications?.pages.flatMap((page) => page.data);

  const markReadNotification = useMutation({
    mutationFn: async (_id: string) => {
      return await request({
        method: "PATCH",
        url: `/update/notifications/${_id}/read`,
      });
    },
    onSuccess: () => {
      refetch();
    },
  });
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetTrigger asChild className="cursor-pointer">
        <Button variant="ghost" size={"icon"} className="relative">
          {" "}
          <BellIcon className="size-6" />
          {allNotifications &&
            allNotifications?.filter((n) => !n.read).length > 0 && (
              <div
                className="absolute -top-1  -right-1  text-xs  text-red-600 font-bold
                text-[10px] md:text-xs "
                aria-label={`${allNotifications.filter((n) => !n.read).length} unread notifications`}
              >
                +{allNotifications.filter((n) => !n.read).length}
              </div>
            )}
        </Button>
      </SheetTrigger>
      <SheetContent className="p-4">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto px-4 space-y-4">
          {isLoading ? (
            <Loader />
          ) : (
            <>
              {allNotifications &&
                allNotifications.map((notification) => {
                  const { icon: Icon, color } = notificationIcons[
                    notification.type as NotificationType
                  ] || {
                    icon: MdMoney,
                    color: "text-gray-400",
                  };
                  return (
                    <div
                      onClick={async () => {
                        if (markReadNotification.isPending) return;
                        if (!notification.read) {
                          await markReadNotification.mutate(notification._id);
                        }
                        if (notification.tenantId) {
                          setSheetOpen(false);
                          return router.push(`/properties/${propertyId}/guest/${notification.tenantId}`);
                        }
                      }}
                      key={notification._id}
                      className={`flex gap-2 items-start border-b p-2 rounded-md  cursor-pointer ${!notification.read ? "bg-muted" : ""}`}
                    >
                      <Icon className={`size-6 shrink-0 ${color}`} />
                      <div className="">
                        <p className={`font-semibold `}>{notification.title}</p>
                        <p className="text-muted-foreground  text-xs">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </>
          )}

          {hasNextPage && (
            <div className="flex justify-center">
              <Button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? "Loading more..." : "Load More"}
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
