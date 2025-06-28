import Loader from "@/components/global/loader";
import useGetAllAnnouncements from "../_hooks/use-get-all-announcements";
import { Bell, Mail, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipDemo,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function PastAnnouncements({
  propertyId,
}: {
  propertyId: string;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading } = useGetAllAnnouncements(propertyId, currentPage);

  return (
    <section className="section-style">
      <h2>Past Announcements</h2>

      <div className="">
        {isLoading ? (
          <Loader parentClassName="max-h-[30dvh]" />
        ) : data ? (
          data.announcements.map((announcement, index) => (
            <div key={index} className="border-b  p-4 my-2">
              <div className="flex justify-between flex-wrap gap-2">
                <h3 className="text-lg font-bold">
                  {index + 1}. {announcement.title}
                </h3>

                <div className="flex gap-2">
                  {announcement.channels.includes("email") && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <p className="text-sm text-gray-500">Email</p>
                    </div>
                  )}

                  {announcement.channels.includes("sms") && (
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4" />
                      <p className="text-sm text-gray-500">SMS</p>
                    </div>
                  )}

                  {announcement.channels.includes("in-app") && (
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      <p className="text-sm text-gray-500">In-App</p>
                    </div>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-500">{announcement.message}</p>

              <div className="flex justify-between items-center mt-2 gap-4">
                <div className="">
                  {announcement.recipients.length > 0 ? (
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      Sent to {announcement.recipients.length}{" "}
                      {announcement.recipients.length === 1
                        ? "recipient"
                        : "recipients"}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild className="cursor-pointer">
                            <Badge>See All</Badge>
                          </TooltipTrigger>
                          <TooltipContent className="max-h-[500px] overflow-y-auto max-w-[300px] p-2">
                            <ul className="list-disc pl-4">
                              {announcement.recipients.map((recipient) => (
                                <li key={recipient._id}>
                                  {recipient.name} ({recipient.email})
                                </li>
                              ))}
                            </ul>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">No recipients found</p>
                  )}
                </div>
                <p className="text-sm text-gray-500  mt-2 w-fit flex-shrink-0">
                  {format(announcement.createdAt, "HH:mm  dd MMM yyyy ")}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No announcements found.</p>
        )}

        <div className="flex items-center justify-center gap-4 mt-4">
          <Button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previovs
          </Button>

          <span>Page {currentPage}</span>

          <Button
            disabled={!data?.hasNextPage}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
}
