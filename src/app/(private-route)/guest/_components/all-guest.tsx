"use client";
import Link from "next/link";
import useGetAllGuests from "../_hooks/use-get-all-guests";
import Loader from "@/components/global/loader";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import getStayingSince from "@/helpers/get-staying-since-date";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import ReactSelect from "@/components/ui/react-select";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

export default function AllGuest() {
  const [searchQuery, setSearchQuery] = useState("");
  const symbol = useUserCurrencySymbol()
  const [typeFilter, setTypeFilter] = useState<"Refund" | "Due" | "All">("All");

  const {
    data,
    isLoading,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
    refetch,
  } = useGetAllGuests(searchQuery, typeFilter);

  const handleSearch = () => {
    if (isLoading) return;
    refetch();
  };

  const allGuests = data?.pages.flatMap((page) => page.data);

  useEffect(() => {
    if (searchQuery.length === 0) {
      refetch();
    }
  }, [searchQuery]);

  return (
    <section className="section-style">
      <div className="flex justify-between items-center flex-wrap">
        <h2>All Guests</h2>
        <div className="flex items-center gap-4">
         
          <ReactSelect
            className="min-w-32"
            value={{
              value: typeFilter,
              label: typeFilter,
            }}
            options={[
              {
                value: "Refund",
                label: "Refund",
              },
              {
                value: "Due",
                label: "Due",
              },
              {
                value: "All",
                label: "All",
              },
            ]}
            onChange={(e) => {
              if (e && "value" in e) {
                setTypeFilter(e.value as "Refund" | "Due" | "All");
              }
            }}
            isClearable={false}
          />
          <div className="flex  relative  ">
            <Search
              className="absolute left-1 top-2 text-muted-foreground  "
              size={20}
            />
            <Input
              placeholder="Search Guest"
              className="pl-8  pr-24 lg:min-w-[450px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
            <button
              onClick={handleSearch}
              disabled={searchQuery.length === 0}
              className={`cursor-pointer absolute right-0 text-sm bg-accent-foreground text-accent h-full px-4 rounded-r-lg   ${searchQuery.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <Loader />
      ) : (
        allGuests && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 xl:gap-8 mt-8">
            {allGuests.length === 0 ? (
              <div className="flex flex-col gap-2 border rounded-lg p-4 col-span-full text-center text-muted-foreground">
                <p>No Guest Found :(</p>
                <p>Change Search Query</p>

                <Button
                  onClick={() => setSearchQuery("")}
                  className="block mx-auto"
                >
                  Clear Search
                </Button>
              </div>
            ) : (
              allGuests.map((guest, index) => (
                <Link
                  href={"/guest/" + guest.userId}
                  className="border rounded-lg flex items-start p-2 gap-2 hover:scale-105 transition-all hover:border-accent-foreground"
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
                        title: "Staying Since",
                        value: getStayingSince(guest.dateOfJoining),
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

                    {guest.refundAmount > 0 ? (
                      <>
                        {[
                          {
                            title: "Date of Leaving",
                            value: new Date(guest.endDate || "").toLocaleDateString(),
                          },
                          {
                            title: "Total Refund",
                            value: guest.refundAmount,
                          },
                        ].map(({ title, value }) => (
                          <div key={title} className="flex items-center gap-2">
                            <p className="text-muted-foreground text-xs shrink-0">
                              {title}
                              {" :"}
                            </p>
                            <p
                              className={`font-semibold text-sm truncate  ${title === "Total Refund" && "text-green-500"}`}
                            >
                              {title === "Total Refund" && symbol}   {value}
                            </p>
                          </div>
                        ))}
                      </>
                    ) : (
                      <>
                        {[
                          {
                            title: "Date of Joining",
                            value: new Date(guest.dateOfJoining).toLocaleDateString(),
                          },
                          {
                            title: "Total Due",
                            value: guest.totalDue,
                          },
                        ].map(({ title, value }) => (
                          <div key={title} className="flex items-center gap-2">
                            <p className="text-muted-foreground text-xs shrink-0">
                              {title}
                              {" :"}
                            </p>
                            <p
                              className={`font-semibold text-sm truncate ${title === "Total Due" && "text-red-500"}`}
                            >
                              {title === "Total Due" && symbol} {value}
                            </p>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </Link>
              ))
            )}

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
