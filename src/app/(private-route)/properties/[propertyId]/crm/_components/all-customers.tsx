import Loader from "@/components/global/loader";
import useGetLeads from "../_hooks/use-get-leads";
import { format } from "date-fns";
import Link from "next/link";
import { Fragment } from "react";
import { Button } from "@/components/ui/button";
import { PencilIcon, Trash } from "lucide-react";
import LeadDialog from "./lead-dailog";
import { TooltipDemo } from "@/components/ui/tooltip";
import NoData from "@/components/global/no-data";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import useDeleteLead from "../_hooks/use-delete-lead";

export default function AllCustomers({ propertyId }: { propertyId: string }) {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useGetLeads(propertyId);
  const { mutate: updateLead } = useDeleteLead();
  return (
    <section className="section-style">
      <h2>All Customers</h2>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8 mt-8">
        {isLoading ? (
          <Loader parentClassName="max-h-[30dvh] col-span-full" />
        ) : data ? (
          <Fragment>
            {data.pages
              .flatMap((page) => page.leads)
              .map((lead, index) => (
                <div
                  key={index}
                  className="border p-4 rounded-lg hover:scale-105 transform transition duration-300"
                >
                  <div className="flex flex-col  gap-2 text-sm">
                    <div className="flex justify-between items-center flex-wrap">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold truncate">
                          {lead.name}
                        </h3>
                        {lead.note && <TooltipDemo text={lead.note} />}
                      </div>
                      <div className="flex items-center gap-2 ">
                        <ConfirmationDialog
                          onConfirm={() => updateLead(lead._id ?? "")}
                        >
                          <Button
                            title="Delete"
                            variant={"destructive"}
                            size={"icon"}
                          >
                            <Trash />
                          </Button>
                        </ConfirmationDialog>
                        <LeadDialog
                          propertyId={propertyId}
                          leadData={lead}
                          type="edit"
                        >
                          <Button
                            title="Edit"
                            variant={"outline"}
                            size={"icon"}
                          >
                            <PencilIcon />
                          </Button>
                        </LeadDialog>
                      </div>
                    </div>
                    <p>DOB: {format(lead.dob ?? "", "dd/MM/yyyy")}</p>

                    <Link
                      href={`mailto:${lead.email}`}
                      className="hover:underline"
                    >
                      {lead.email}
                    </Link>
                    <Link
                      href={`tel:${lead.phoneNumber}`}
                      className="hover:underline"
                    >
                      {lead.phoneNumber}
                    </Link>

                    <p className="text-xs text-muted-foreground w-fit ml-auto">
                      Created on: {format(lead.createdAt ?? "", "dd/MM/yyyy")}
                    </p>
                  </div>
                </div>
              ))}

            {hasNextPage && (
              <Button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="col-span-full w-fit mx-auto mt-4"
              >
                {isFetchingNextPage ? "Loading more..." : "Load More"}
              </Button>
            )}
          </Fragment>
        ) : (
          <div className="col-span-full">
            <NoData />
          </div>
        )}
      </div>
    </section>
  );
}
