"use client";

import { Button } from "@/components/ui/button";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { LucidePlusCircle } from "lucide-react";
import Image from "next/image";
import { BsFillHouseHeartFill } from "react-icons/bs";

export default function Main() {
  const currentUser = useGetCurrentUser();
  return (
    <main className=" container pb-16 pt-8">


    {/* User Detail Banner */}
      <div className="bg-background border shadow  rounded-lg grid lg:grid-cols-2 ">
        <div className="p-4 flex flex-col justify-between">
          <div className="flex items-center gap-4">
            <Image
              src={currentUser.data?.profileImgUrl || "/avatar.png"}
              width={100}
              height={100}
              quality={100}
              alt="avatar"
              className="size-36 rounded-full object-cover"
            />

            <div className="flex flex-col gap-2">
              <h2>Hello, {currentUser.data?.name}</h2>
              <div className="text-lg flex items-center gap-2">
                Welcome back to{" "}
                <span className="flex items-center gap-2 font-semibold">
                  Inncontrol <BsFillHouseHeartFill />
                </span>{" "}
              </div>
            </div>
          </div>

          <div className="mt-4">
            {currentUser.data?.propertyId ? (
              <div className="flex items-center gap-4 border px-4  py-2 w-fit rounded-lg">
                <p className=" font-semibold">
                  You have added a property, View it now
                </p>
                <Button> View Property</Button>
              </div>
            ) : (
              <div className="flex items-center gap-4 border px-4  py-2 w-fit rounded-lg">
                <p className=" font-semibold">
                  You have not added any properties, Add one now
                </p>
                <Button>
                  {" "}
                  <LucidePlusCircle />
                  Add Property
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="max-h-64 hidden lg:block">
          <Image
            src={"/buildings.png"}
            width={500}
            height={500}
            alt="Buildings Image"
            className="w-full h-full dark:invert "
            quality={100}
          />
        </div>
      </div>
       {/* End - User Detail Banner  */}


       {/* Check for propeties if there are no properties show a create now with lottie animation else jo anallysis */}
    </main>
  );
}
