"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ReactSelect from "@/components/ui/react-select";
import { ArrowLeft, Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import useGetGuest from "../_hooks/use-get-guest";
import Image from "next/image";
import Loader from "@/components/global/loader";
import NoData from "@/components/global/no-data";
import { useGuestStore } from "../_hooks/use-guest-store";
import { useUpdateProfileImage } from "../_hooks/use-update-guest";
import ProfileForm from "./profile-form";
import DocumentForm from "./document-form";
import Dues from "./dues";
import { format } from "date-fns";
import getStayingSince from "@/helpers/get-staying-since-date";
import GuestPassbookTable from "./guest-passbook-table";
import ActionComponent from "./action-component";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

export default function Main({ guestId }: { guestId: string }) {
  const symbol = useUserCurrencySymbol()
  const [selectedTab, setSelectedTab] = useState("Profile");
  const router = useRouter();
  //guest profile
  const { data: guest, isLoading } = useGetGuest(guestId);
  const { updateGuest, guestData } = useGuestStore();
  const updateProfileImage = useUpdateProfileImage();

  const tabs = ["Profile", "Documents", "Dues", "Passbook"];

  if (isLoading) return <Loader />;
  else if (!guest) return <NoData />;



  const profileData = [
    {
      key: "Name",
      value: guest.user.name,
    },
    {
      key: "Email",
      value: guest.user.email,
    },
    {
      key: "Phone",
      value: guest.user.phoneNumber ? guest.user.phoneNumber : "N/A",
    },

    {
      key: "Date of Joining",
      value: guest.rentalDetails?.dateOfJoining
        ? format(guest.rentalDetails.dateOfJoining, "dd-MM-yyyy")
        : "N/A",
    },
    {
      key: "Staying Since",
      value: guest.rentalDetails?.dateOfJoining
        ? getStayingSince(guest.rentalDetails.dateOfJoining)
        : "N/A",
    },
    {
      key: "Move Out Date",
      value: guest.rentalDetails?.moveOutDate
        ? guest.rentalDetails.moveOutDate
        : "N/A",
    },
    {
      key: "Agreement Period",
      value: `${guest.rentalDetails?.agreementPeriodMonths} months`,
    },
    {
      key: "Notice Period",
      value: `${guest.rentalDetails?.noticePeriodDays} days`,
    },
  ];


  return (
    <main className=" container pb-16 pt-8 grid grid-cols-1 gap-8">
      <section className="section-style">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center">
            <Button variant={"ghost"} size={"icon"} onClick={() => router.back()}>
              <ArrowLeft />
            </Button>
            <h2>Profile </h2>
          </div>
          <ActionComponent assignedTenantId={guest.rentalDetails.assignedTenantId ?? ""} dateOfJoining={guest.rentalDetails.dateOfJoining} securityAmount={guest.rentalDetails.securityDeposit} pendingAmount={guest.rentalDetails.totalDues} />
        </div>

        <div className="mt-4 border rounded-md p-4 flex flex-col      lg:items-center lg:flex-row gap-6">
          <div className="size-32 rounded-full  border  relative mx-auto ">
            <Image
              alt={"guest profile image"}
              src={guestData.profileImage.url || guest?.user.profileImgUrl}
              fill
              className="rounded-full object-cover"
            />
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) => {
                if (updateProfileImage.isPending) return;
                const file = e.target.files?.[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                updateGuest({ profileImage: { file, url } });
                if (!file && !guestId) return;
                updateProfileImage.mutate(guestId);
              }}
              id="profileImage"
            />
            <Button
              title="Upload Profile Image"
              className="rounded-full absolute bottom-1 right-1"
              size={"icon"}
              onClick={() => document.getElementById("profileImage")?.click()}
            >
              <Camera />
            </Button>
          </div>

          <div className="flex-1 overflow-x-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {profileData.map(({ key, value }, index) => (
                <div
                  key={index}
                  className="flex flex-col space-y-1 border  rounded-md p-4"
                >
                  <p className="font-semibold  lg:text-lg">{key}</p>
                  <p className="text-base">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-style mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="border rounded-md p-4">
          <h3 className="text-xl font-semibold">Financial Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3  gap-4 mt-4">
            {[
              {
                key: "Total Rent",
                value: `${symbol} ${guest.rentalDetails?.fixedMonthlyRent || 0}`,
              },
              {
                key: "Security Deposit",
                value: `${symbol} ${guest.rentalDetails?.securityDeposit || 0}`,
              },
              {
                key: "Total Due",
                value: `${symbol} ${guest.rentalDetails?.totalDues || 0}`,
              },
            ].map(({ key, value }, index) => (
              <div
                key={index}
                className=" flex flex-col space-y-1 border  rounded-md p-4"
              >
                <p className="font-semibold  lg:text-lg">{key}</p>
                <p className=" text-base">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="border rounded-md p-4">
          <h3 className="text-xl font-semibold">Status Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 mt-4">
            {Object.entries(guest.user.verifications).map(
              ([key, value], index) => (
                <div
                  key={index}
                  className=" flex  items-center gap-2 border  rounded-md p-2"
                >
                  <p className="font-semibold  text-sm">
                    {key === "rentingTerms"
                      ? "Renting Terms"
                      : key === "idVerification"
                        ? "ID Verification"
                        : key === "backgroundCheck"
                          ? "Background Check"
                          : key === "policeVerification"
                            ? "Police Verification"
                            : key}
                  </p>
                  <Badge
                    variant={
                      value.status === "approved"
                        ? "available"
                        : value.status === "pending"
                          ? "occupied"
                          : "full"
                    }
                  >
                    {value.status.charAt(0).toUpperCase() +
                      value.status.slice(1)}
                  </Badge>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      <section className="section-style mt-8">
        <h2 className="mb-4">Select Tab</h2>
        <div className="hidden sm:flex items-center gap-4 flex-wrap lg:gap-8">
          {tabs.map((title, i) => (
            <Badge
              className="h-12 px-4 text-base flex-1 cursor-pointer font-bold duration-300"
              key={i}
              variant={selectedTab === title ? "default" : "outline"}
              onClick={() => setSelectedTab(title)}
            >
              {title}
            </Badge>
          ))}
        </div>

        <div className="sm:hidden">
          <ReactSelect
            isClearable={false}
            options={tabs.map((t) => ({ value: t, label: t }))}
            value={{ value: selectedTab, label: selectedTab }}
            onChange={(value) => {
              if (value && "value" in value) setSelectedTab(value.value);
            }}
          />
        </div>
      </section>

      <section className="section-style mt-8">
        {selectedTab === "Profile" && <ProfileForm guestId={guestId} />}
        {selectedTab === "Documents" && <DocumentForm guestId={guestId} />}
        {selectedTab === "Dues" && <Dues guestId={guestId} assignedTenantId={guest.rentalDetails.assignedTenantId ?? ""} />}
        {selectedTab === "Passbook" && <GuestPassbookTable tenantId={guest.user._id ?? ""} />}
      </section>
    </main>
  );
}
