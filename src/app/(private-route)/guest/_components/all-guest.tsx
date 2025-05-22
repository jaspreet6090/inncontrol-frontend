"use client";
import Link from "next/link";
import useGetAllGuests from "../_hooks/use-get-all-guests";
import Loader from "@/components/global/loader";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import getStayingSince from "@/helpers/get-staying-since-date";


export default function AllGuest() {
  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useGetAllGuests();
  return (
    <section className="section-style">
      <h2>All Guests</h2>

      {isLoading ? (
        <Loader />
      ) : (
        data && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-8">
            {data.pages
              .flatMap((page) => page.data)
              .map((guest, index) => (
                <Link
                  href={"/guest/" + guest.userId}
                  className="border rounded-lg flex items-center p-2 gap-2 hover:scale-105 transition-all hover:border-accent-foreground"
                  key={index}
                >
                  {/* <Image /> */}
                  <Image
                    src={guest.profileImgUrl}
                    width={1000}
                    height={1000}
                    alt={guest.name}
                    className="size-16   shrink-0 rounded-full border backdrop:blur-md bg-accent"
                  ></Image>

                  <div className=" grid grid-cols-1 gap-2">
                    {[
                      {
                        title: "Guest Name",
                        value: guest.name,
                      },
                      {
                        title: "Room No.",
                        value: guest.roomNumber,
                      },
                      {
                        title: "Date of Joining",
                        value: format(guest.dateOfJoining, "dd/MM/yyyy"),
                      },
                      {
                        title: "Staying Since",
                        value: getStayingSince(guest.dateOfJoining),
                      },
                      {
                        title: "Total Due",
                        value: `₹ ${guest.totalDue}`,
                      },
                    ].map(({ title, value }) => (
                      <div key={title} className="flex items-center gap-2">
                        <p className="text-muted-foreground text-xs shrink-0">
                          {title}
                          {" :"}
                        </p>
                        <p className="font-semibold text-sm truncate">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                </Link>
              ))}

            {hasNextPage && (
              <div className="flex items-center justify-center col-span-full">
                <Button onClick={() => fetchNextPage()}>
                  {isFetchingNextPage
                    ? "Loading more..."
                    : hasNextPage
                      ? "Load More"
                      : "Nothing more to load"}
                </Button>
              </div>
            )}
          </div>
        )
      )}
    </section>
  );
}
