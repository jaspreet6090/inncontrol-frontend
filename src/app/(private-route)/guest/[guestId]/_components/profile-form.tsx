"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGuestStore } from "../_hooks/use-guest-store";
import { useEffect, useState } from "react";
import ReactSelect from "@/components/ui/react-select";
import RequiredStar from "@/components/ui/required-star";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { useUpdateProfile } from "../_hooks/use-update-guest";
import useGetGuest from "../_hooks/use-get-guest";
import { Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

const profileTabs = [
  "Personal Details",
  "Academic / Work Details",
  "Address Details",
  "Guardian Details",
];
export default function ProfileForm({ guestId }: { guestId: string }) {
  const [activeTab, setActiveTab] = useState(0);
  const [editable, setEditable] = useState(false);
  const { guestData, updateGuest } = useGuestStore();
  const { data: guest } = useGetGuest(guestId);

  const updateProfile = useUpdateProfile(guestId);

  function setDataToStore() {
    updateGuest({
      name: guest?.user.name,
      phoneNumber: guest?.user.phoneNumber,
      gender: guest?.user.gender,
      tenantType: guest?.user.tenantType,
      dateOfBirth: guest?.user.dateOfBirth
        ? new Date(guest?.user.dateOfBirth)
        : undefined,
      bloodGroup: guest?.user.bloodGroup,
      courseYear: guest?.user.courseYear,
      officeOrCollegeName: guest?.user.officeOrCollegeName,
      instituteId: guest?.user.instituteId,
      govtIdNumber: guest?.user.govtIdNumber,
      permanentAddress: guest?.user.permanentAddress,
      currentAddress: guest?.user.currentAddress,
      nationality: guest?.user.nationality,
      motherTongue: guest?.user.motherTongue,
      guardianDetails: guest?.user.guardianDetails,
    });
  }

  useEffect(() => {
    setDataToStore();
  }, [guest, setDataToStore]);

  const academicFields = [
    {
      label: "Course Year",
      value: guestData.courseYear,
      id: "courseYear",
      type: "text",
      placeholder: "2023",
    },
    {
      label: "Institute/College Name",
      id: "officeOrCollegeName",
      value: guestData.officeOrCollegeName,
      type: "text",
      placeholder: "XYZ University",
    },
    {
      id: "instituteId",
      value: guestData.instituteId,
      label: "Institute/College ID",
      type: "text",
      required: true,
      placeholder: "ABC123",
    },
    {
      id: "govtIdNumber",
      value: guestData.govtIdNumber,
      label: "Government ID Number",
      type: "text",
      required: true,
      placeholder: "1234567890",
    },
  ];

  const addressFields = [
    {
      id: "permanentAddress",
      value: guestData.permanentAddress,
      label: "Permanent Address",
      type: "text",
      required: true,
      placeholder: "Enter Full Address",
    },
    {
      id: "currentAddress",
      value: guestData.currentAddress,
      label: "Current Address",
      type: "text",
      required: true,
      placeholder: "Enter Full Address",
    },
    {
      label: "Nationality",
      value: guestData.nationality,
      id: "nationality",
      type: "text",
      required: true,
      placeholder: "Indian",
    },
    {
      label: "Mother Tongue",
      value: guestData.motherTongue,
      id: "motherTongue",
      type: "text",
      placeholder: "Hindi",
    },
  ];

  const guardianFields = [
    {
      label: "Father Name",
      value: guestData.guardianDetails?.fatherName,
      id: "fatherName",
      type: "text",
      required: true,
      placeholder: "Enter Father Name",
    },
    {
      label: "Father Contact",
      value: guestData.guardianDetails?.fatherContact,
      id: "fatherContact",
      type: "text",
      required: true,
      placeholder: "Enter Father Contact",
    },
    {
      label: "Mother Name",
      value: guestData.guardianDetails?.motherName,
      id: "motherName",
      type: "text",
      required: true,
      placeholder: "Enter Mother Name",
    },
    {
      label: "Local Guardian Name",
      value: guestData.guardianDetails?.localGuardianName,
      id: "localGuardianName",
      type: "text",
      required: true,
      placeholder: "Enter Local Guardian Name",
    },
    {
      label: "Local Guardian Contact",
      value: guestData.guardianDetails?.localGuardianPhone,
      id: "localGuardianPhone",
      type: "text",
      required: true,
      placeholder: "Enter Local Guardian Contact",
    },
    {
      label: "Local Guardian Address",
      value: guestData.guardianDetails?.localGuardianAddress,
      id: "localGuardianAddress",
      type: "text",
      required: true,
      placeholder: "Enter Local Guardian Address",
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2>Profile</h2>
        <Button
          className="sm:h-12  sm:text-base"
          onClick={() => setEditable(!editable)}
          variant={editable ? "destructive" : "outline"}
        >
          {editable ? <X /> : <Pencil />} {editable ? "Cancel" : "Edit"}
        </Button>
      </div>
      <div className="mt-4 col-span-full hidden sm:flex items-center gap-4">
        {profileTabs.map((tab, index) => {
          return (
            <Button
              onClick={() => setActiveTab(index)}
              key={index}
              variant={index === activeTab ? "default" : "outline"}
              className="flex-1 w-full"
            >
              {tab}
            </Button>
          );
        })}
      </div>
      <div className="col-span-full sm:hidden">
        <ReactSelect
          options={profileTabs.map((tab) => ({ label: tab, value: tab }))}
          value={{
            label: profileTabs[activeTab],
            value: profileTabs[activeTab],
          }}
          isClearable={false}
          onChange={(value) => {
            if (value && "value" in value)
              setActiveTab(profileTabs.indexOf(value.value));
          }}
        />
      </div>
      <div className="col-span-full border-b my-4" />
      {/* Personal Details*/}
      {activeTab === 0 && (
        <form
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (updateProfile.isPending) return;
            updateProfile.mutate(guestData);
          }}
        >
          <h3 className="col-span-full">Personal Details</h3>
          {[
            {
              label: "Full Name",
              value: guestData.name,
              id: "name",
              placeholder: "John Doe",
              type: "text",
              required: true,
            },
            {
              label: "Phone Number",
              value: guestData.phoneNumber,
              id: "phoneNumber",
              type: "number",
              placeholder: "+91-1234567890",
              required: true,
            },
            {
              label: "Blood Group",
              value: guestData.bloodGroup,
              id: "bloodGroup",
              type: "text",
              placeholder: "A+",
            },
          ].map((field) => {
            return (
              <div key={field.id}>
                <Label className="mb-1.5" htmlFor={field.id}>
                  {field.label} {field.required && <RequiredStar />}
                </Label>
                <Input
                  type={field.type}
                  id={field.id}
                  readOnly={!editable}
                  className={cn(!editable && "cursor-not-allowed")}
                  placeholder={field.placeholder}
                  value={field.value}
                  required={field.required}
                  onChange={(e) => updateGuest({ [field.id]: e.target.value })}
                />
              </div>
            );
          })}

          {[
            {
              label: "Gender",
              id: "gender",
              options: ["Male", "Female", "Other"].map((g) => ({
                label: g,
                value: g,
              })),
              value: guestData.gender
                ? {
                    label: guestData.gender,
                    value: guestData.gender,
                  }
                : undefined,
              required: true,
            },
            {
              label: "Tenant Type",
              id: "tenantType",
              options: ["Student", "Working", "Other"].map((g) => ({
                label: g,
                value: g,
              })),
              value: guestData.tenantType
                ? {
                    label: guestData.tenantType,
                    value: guestData.tenantType,
                  }
                : undefined,

              required: true,
            },
          ].map((field) => (
            <div key={field.id}>
              <Label className="mb-1.5" htmlFor={field.id}>
                {field.label} {field.required && <RequiredStar />}
              </Label>
              <ReactSelect
                className={cn(!editable && "cursor-not-allowed")}
                isDisabled={!editable}
                required={field.required}
                value={field.value}
                options={field.options}
                onChange={(selectedValue) => {
                  if (selectedValue && "value" in selectedValue) {
                    updateGuest({ [field.id]: selectedValue.value });
                  }
                }}
              />
            </div>
          ))}

          <div>
            <Label className="mb-1.5" htmlFor="dateOfBirth">
              Date of Birth <RequiredStar />
            </Label>
            <DatePicker
              isDisabled={!editable}
              initialDate={guestData.dateOfBirth}
              onDateChange={(date) => {
                updateGuest({
                  dateOfBirth: date,
                });
              }}
            />
          </div>

          {editable && (
            <div className="col-span-full grid sm:grid-cols-2 gap-8  border-t mt-8 py-4">
              <Button
                title="Reset"
                className="h-10 text-base order-2 sm:order-1"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  setDataToStore();
                }}
              >
                Reset
              </Button>
              <Button
                title="Save"
                className="h-10 text-base sm:order-2  "
                type="submit"
              >
                Save
              </Button>
            </div>
          )}
        </form>
      )}
      {/* Academic / Work Info */}
      {activeTab === 1 && (
        <form
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (updateProfile.isPending) return;
            updateProfile.mutate(guestData);
          }}
        >
          {academicFields.map((field) => {
            return (
              <div key={field.id}>
                <Label className="mb-1.5" htmlFor={field.id}>
                  {field.label} {field.required && <RequiredStar />}
                </Label>
                <Input
                  type={field.type}
                  readOnly={!editable}
                  className={cn(!editable && "cursor-not-allowed")}
                  id={field.id}
                  placeholder={field.placeholder}
                  value={field.value}
                  required={field.required}
                  onChange={(e) => updateGuest({ [field.id]: e.target.value })}
                />
              </div>
            );
          })}

          {editable && (
            <div className="col-span-full grid sm:grid-cols-2 gap-8  border-t mt-8 py-4">
              <Button
                title="Reset"
                className="h-10 text-base order-2 sm:order-1"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  setDataToStore();
                }}
              >
                Reset
              </Button>
              <Button
                title="Save"
                className="h-10 text-base sm:order-2  "
                type="submit"
              >
                Save
              </Button>
            </div>
          )}
        </form>
      )}

      {/* Address Info */}
      {activeTab === 2 && (
        <form
          className="grid sm:grid-cols-2 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (updateProfile.isPending) return;
            updateProfile.mutate(guestData);
          }}
        >
          {addressFields.map((field) => {
            return (
              <div key={field.id}>
                <Label className="mb-1.5" htmlFor={field.id}>
                  {field.label} {field.required && <RequiredStar />}
                </Label>
                {field.id === "currentAddress" ||
                field.id === "permanentAddress" ? (
                  <Textarea
                    readOnly={!editable}
                    className={cn(!editable && "cursor-not-allowed")}
                    id={field.id}
                    rows={8}
                    placeholder={field.placeholder}
                    value={field.value}
                    required={field.required}
                    onChange={(e) =>
                      updateGuest({ [field.id]: e.target.value })
                    }
                  />
                ) : (
                  <Input
                    readOnly={!editable}
                    className={cn(!editable && "cursor-not-allowed")}
                    type={field.type}
                    id={field.id}
                    placeholder={field.placeholder}
                    value={field.value}
                    required={field.required}
                    onChange={(e) =>
                      updateGuest({ [field.id]: e.target.value })
                    }
                  />
                )}
              </div>
            );
          })}
          {editable && (
            <div className="col-span-full grid sm:grid-cols-2 gap-8  border-t mt-8 py-4">
              <Button
                title="Reset"
                className="h-10 text-base order-2 sm:order-1"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  setDataToStore();
                }}
              >
                Reset
              </Button>
              <Button
                title="Save"
                className="h-10 text-base sm:order-2  "
                type="submit"
              >
                Save
              </Button>
            </div>
          )}
        </form>
      )}

      {/* Guardian Info */}
      {activeTab === 3 && (
        <form
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 "
          onSubmit={(e) => {
            e.preventDefault();
            if (updateProfile.isPending) return;
            updateProfile.mutate(guestData);
          }}
        >
          {guardianFields.map((field) => {
            return (
              <div key={field.id}>
                <Label className="mb-1.5" htmlFor={field.id}>
                  {field.label} {field.required && <RequiredStar />}
                </Label>
                <Input
                  readOnly={!editable}
                  className={cn(!editable && "cursor-not-allowed")}
                  type={field.type}
                  id={field.id}
                  placeholder={field.placeholder}
                  value={field.value}
                  required={field.required}
                  onChange={(e) =>
                    updateGuest({
                      guardianDetails: {
                        ...guestData.guardianDetails,
                        [field.id]: e.target.value,
                      },
                    })
                  }
                />
              </div>
            );
          })}
          {editable && (
            <div className="col-span-full grid sm:grid-cols-2 gap-8  border-t mt-8 py-4">
              <Button
                title="Reset"
                className="h-10 text-base order-2 sm:order-1"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  setDataToStore();
                }}
              >
                Reset
              </Button>
              <Button
                title="Save"
                className="h-10 text-base sm:order-2  "
                type="submit"
              >
                Save
              </Button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
