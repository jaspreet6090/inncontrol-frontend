"use client";

import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import EditMessMenu from "./edit-mess-menu";
import { Button } from "@/components/ui/button";
import { SquareMenu, Link as LinkIcon, Pencil, X, Download } from "lucide-react";
import ReactSelect from "@/components/ui/react-select";
import { useMessStore } from "../_hooks/use-mess-store";
import { days } from "@/constants/mess-config";
import MealSchedule from "./meal-schedule";
import { toast } from "sonner";
import useGetMess from "../_hooks/use-get-mess";
import { Badge } from "@/components/ui/badge";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import UpdatePricing from "./use-update-pricing";
import { QRCodeDialog } from "@/components/global/qr-code";
import NoData from "@/components/global/no-data";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";




export default function Main() {
  const { data: currentUser } = useGetCurrentUser();
  const symbol = useUserCurrencySymbol()
  const getMessMenu = useGetMess(currentUser?.propertyId || "");
  const [showPricing, setShowPricing] = useState(true);

  const { isEditing, setIsEditing, selectedDay, setSelectedDay } = useMessStore();

  const publicMessMenuLink = useMemo(() => {
    return `${process.env.NEXT_PUBLIC_HOSTED_URL}/${currentUser?.propertyId}/mess-menu`;
  }, [currentUser?.propertyId]);


  function handleCopyLink(link: string) {
    navigator.clipboard.writeText(link);
    toast.success("Link copied to clipboard");
  }

  const handleEditClick = () => {
    setIsEditing(!isEditing);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 500) {
        setShowPricing(false);
      }
    };

    window.addEventListener("resize", handleResize);
    // Optional: run once on mount
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <main className="container pb-16 pt-8 grid grid-cols-1 gap-4">



      {
        currentUser?.propertyId ? (
          <>
            <section className="section-style">
              <h2>Mess Management</h2>


              <div className="flex flex-wrap items-center justify-between gap-2  mt-4 ">
                {
                  getMessMenu.data && <div className="space-x-2 space-y-2">
                    <QRCodeDialog url={publicMessMenuLink} heading="Share Mess Menu" downloadName="mess-menu.png"  >
                      <Button variant={"outline"}><Download /> Download QR</Button>
                    </QRCodeDialog>
                    <Button variant={"outline"} onClick={() => handleCopyLink(publicMessMenuLink)}><LinkIcon /> Copy Link</Button>
                    <Button variant={"outline"} asChild><Link href={publicMessMenuLink} target="_blank">
                      <span className="flex items-center gap-2">
                        <SquareMenu /> Preview Menu
                      </span>
                    </Link></Button>
                  </div>
                }
                <div className="ml-auto">
                  {

                    isEditing ? <Button onClick={handleEditClick} variant={"destructive"}><X /> Cancel</Button>
                      : <Button aria-label="Edit Mess Menu" onClick={handleEditClick}><Pencil /> { getMessMenu.data ? "Edit" : "Create"}</Button>
                  }
                </div>
              </div>



            </section>
            {
              getMessMenu.data && <>

                <div className="flex items-center justify-between gap-2">
                  <h3>Pricing</h3>
                  <div className="flex gap-2">
                    <UpdatePricing menuId={getMessMenu.data?._id || ""} prevPricing={getMessMenu.data?.pricing ? JSON.parse(JSON.stringify(getMessMenu.data?.pricing)) : {}} />
                    <Button variant={"outline"} onClick={() => setShowPricing(!showPricing)}>{showPricing ? "Hide" : "Show"}</Button>
                  </div>
                </div>
                {/* Pricing */}
                {
                  showPricing && <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(getMessMenu.data?.pricing ?? {}).map(([key, value]) => (
                      <div key={key} className="flex items-center flex-col gap-2 rounded-md border p-4 bg-background shadow">
                        <p className="font-semibold capitalize">{key}</p>
                        <div className="divide-x space-x-4">
                          {value ? (
                            <>
                              <Badge className="pr-4">Monthly: {symbol}{value.monthly}</Badge>
                              <Badge className="pr-4">Yearly: {symbol}{value.yearly}</Badge>
                            </>
                          ) : (
                            <Badge className="pr-4">No pricing</Badge>
                          )}

                        </div>
                      </div>
                    ))}
                  </div>
                }
                <div className="my-4 border-t pt-4">
                  <ReactSelect isClearable={false} isSearchable={false} onChange={(selectedValue) => selectedValue && 'value' in selectedValue && setSelectedDay(selectedValue.value as TDay)} className="md:hidden" options={days.map((day) => ({ label: day.charAt(0).toUpperCase() + day.slice(1), value: day }))} value={{ label: selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1), value: selectedDay }} />
                  <div className=" flex-wrap justify-center hidden md:flex">
                    {days.map((day) => (
                      <Button
                        size={"lg"}
                        className="capitalize m-1"
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        variant={selectedDay === day ? "default" : "outline"}
                      >
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>
              </>
            }

            {
              isEditing ? (
                <EditMessMenu propertyId={currentUser?.propertyId} />
              ) : (
                <MealSchedule propertyId={currentUser?.propertyId} />
              )
            }

          </>) : <div>
          <h2 className="mb-4">Mess Management</h2>
          <NoData description="Please add a property first" />

        </div>
      }

    </main>
  );
}
