import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ReactSelect from "@/components/ui/react-select";
import useQuickAssignStore from "../_hooks/use-quick-assign-store";

import { useState } from "react";
import useGetRooms from "@/app/(private-route)/properties/[propertyId]/(details)/floor/[floorId]/room/[roomId]/_hooks/use-get-room";
import useGetBeds from "@/app/(private-route)/properties/[propertyId]/(details)/floor/[floorId]/room/[roomId]/_hooks/use-get-bed";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import useGetProperties from "@/app/(private-route)/properties/_hooks/use-get-properties";
type IFloor = {
    _id: string,
    floorName: string
}

type IRoom = {
    _id: string,
    roomNumber: string
    type?: string
    rentPerBed?: number
    totalBeds?: number
    availableBeds?: number
}

type IBed = {
    _id: string,
    bedNumber: string
}
export default function SelectBedTab() {
    const {
        setCurrentStep,
        setBedDetails,
        bedDetails,
        setOpen
    } = useQuickAssignStore();
    const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
    const { data, isLoading } = useGetProperties(propertyId);
    const allPropertiesFloors = data?.floors || {};
    const floorData = allPropertiesFloors[propertyId as keyof typeof allPropertiesFloors] as TFloor[] || [];
    const roomData = useGetRooms(bedDetails.floorId ?? "");
    const bedData = useGetBeds(bedDetails.roomId ?? "");




    const [selectedFloor, setSelectedFloor] = useState<IFloor | null>(null);
    const [selectedRoom, setSelectedRoom] = useState<IRoom | null>(null);
    const [selectedBed, setSelectedBed] = useState<IBed | null>(null);
    return (
        <form className="grid grid-cols-1 gap-4 " onSubmit={(e) => {
            e.preventDefault();
            setCurrentStep(2)
        }} >
            <h2>Confirm Bed Details</h2>

            <div className="flex flex-wrap gap-2 items-center">
                {
                    [
                        {
                            label: "Floor",
                            value: selectedFloor?.floorName ?? "N/A"

                        },
                        {
                            label: "Room",
                            value: selectedRoom?.roomNumber ?? "N/A"
                        },
                        {
                            label: "Bed",
                            value: selectedBed?.bedNumber ?? "N/A"
                        },
                    ].map((item, index) => (
                        <Badge key={index} >{item.label}: {item.value}</Badge>
                    ))
                }


                <Button onClick={() => {
                    setSelectedFloor(null)
                    setSelectedRoom(null)
                    setSelectedBed(null)
                    setBedDetails({ floorId: "", roomId: "", bedId: "" })
                }} variant="outline" size={"sm"}
                    type="button" className="ml-auto">Clear</Button>
            </div>
            <div>
                <ReactSelect label="Select Floor" onChange={(selectedValue) => {
                    if (selectedValue && 'value' in selectedValue) {
                        setBedDetails({ ...bedDetails, floorId: selectedValue.value })
                        const floorInfo = floorData.find((item) => item._id === selectedValue.value)
                        setSelectedFloor({
                            _id: selectedValue.value,
                            floorName: floorInfo?.floorName ?? ""
                        })
                    }
                }}
                    placeholder={isLoading ? "Loading..." : "Select Floor"}
                    isClearable={false}
                    value={selectedFloor ? { label: selectedFloor.floorName, value: selectedFloor._id } : null}
                    isDisabled=
                    {isLoading} options={floorData.map((item) => ({ label: item.floorName, value: item._id }))} />
            </div>

            <div className="">
                <ReactSelect label="Select Room" onChange={(selectedValue) => {
                    if (selectedValue && 'value' in selectedValue) {
                        setBedDetails({ ...bedDetails, roomId: selectedValue.value })
                        const roomInfo = roomData.data?.find((item) => item._id === selectedValue.value)
                        setSelectedRoom({
                            _id: selectedValue.value,
                            roomNumber: roomInfo?.roomNumber ?? "",
                            totalBeds: roomInfo?.totalBeds ?? 0,
                            availableBeds: roomInfo?.availableBeds ?? 0,
                            type: roomInfo?.rentType ?? "",
                            rentPerBed: roomInfo?.rentType === "shared" ? roomInfo?.sharedRentPerBed : roomInfo?.privateRoomRent



                        })
                    }
                }} options={roomData.data?.map((item) => ({ label: item.roomNumber, value: item._id ?? "" }))}
                    value={selectedRoom ? { label: selectedRoom.roomNumber, value: selectedRoom._id } : null}
                    isClearable={false}
                    isDisabled={!bedDetails.floorId || roomData.isLoading}
                    placeholder={!bedDetails.floorId ? "Select Floor First" : roomData.isLoading ? "Loading..." : "Select Room"}
                />

            </div>
            <div className="flex flex-wrap gap-2 items-center">
                {
                    [
                        {
                            label: "Type",
                            value: selectedRoom?.type ?? "N/A"

                        },
                        {
                            label: "Rent Per Bed",
                            value: selectedRoom?.rentPerBed ? selectedRoom?.rentPerBed : "N/A"
                        },
                        {
                            label: "Total Beds",
                            value: selectedRoom?.totalBeds ? selectedRoom?.totalBeds : "N/A"
                        },
                        {
                            label: "Available Beds",
                            value: selectedRoom?.availableBeds ? selectedRoom?.availableBeds : "N/A"
                        },
                    ].map((item, index) => (
                        <Badge key={index}>{item.label}: {item.value}</Badge>
                    ))
                }
            </div>
            <div>
                <ReactSelect label="Select Available Bed" options={bedData.data?.filter(item => item.rentStatus === "available").map((item) => ({ label: item.bedNumber, value: item._id ?? "" }))} onChange={(selectedValue) => {
                    if (selectedValue && 'value' in selectedValue) {
                        setBedDetails({ ...bedDetails, bedId: selectedValue.value })
                        const bedInfo = bedData.data?.find((item) => item._id === selectedValue.value)
                        setSelectedBed({
                            _id: selectedValue.value,
                            bedNumber: bedInfo?.bedNumber ?? "",

                        })
                    }
                }}
                    value={selectedBed ? { label: selectedBed.bedNumber, value: selectedBed._id } : null}
                    isClearable={false}
                    isDisabled={!bedDetails.roomId || bedData.isLoading}
                    placeholder={!bedDetails.roomId ? "Select Room First" : bedData.isLoading ? "Loading..." : "Select Bed"}
                />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-6">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button disabled={bedDetails.bedId ? false : true} type="submit">Next</Button>
            </div>
        </form>
    );
}