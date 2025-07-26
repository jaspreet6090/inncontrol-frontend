"use client";

import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import useGetBedsInfo from "./_hooks/use-get-beds-info";
import ReactTable from "@/components/react-table/table";
import { bedsColumn } from "./_components/columns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReactSelect from "@/components/ui/react-select";
import Loader from "@/components/global/loader";
import NoData from "@/components/global/no-data";

export default function BedsQR() {
    const [page, setPage] = useState(1);
    const [roomId, setRoomId] = useState<string | null>(null);
    const { data: currentUser } = useGetCurrentUser();
    const propertyId = currentUser?.propertyId
    const { data: bedsInfo, isLoading } = useGetBedsInfo(propertyId, page, roomId);
    return (
        <main className="mt-8 space-y-4 grid grid-cols-1 ">
            <h2>Beds QR</h2>

            {
                bedsInfo ? <>
                    <ReactSelect
                        label="Select Room"
                        className="w-40"
                        value={
                            roomId
                                ? bedsInfo?.rooms
                                    .map((room) => ({
                                        value: room._id,
                                        label: room.roomNumber,
                                    }))
                                    .find((option) => option.value === roomId) ?? null
                                : null
                        }
                        onChange={(e) => {
                            if (!e) {
                                setRoomId(null); // when cleared
                            } else if ("value" in e) {
                                setRoomId(e.value); // when selected
                            }
                        }}
                        options={bedsInfo?.rooms.map((room) => ({
                            value: room._id,
                            label: room.roomNumber,
                        }))}
                        placeholder="Select Room"
                    />

                    {
                        isLoading ? (
                            <div className="h-[400px] flex items-center justify-center"><Loader /></div>
                        ) : bedsInfo && (
                            <>
                                <ReactTable data={bedsInfo?.beds} columns={bedsColumn(propertyId, bedsInfo.property.name)} />
                                <div className="flex items-center gap-4 justify-center mt-6">
                                    <Button size={"sm"} onClick={() => setPage(page - 1)} disabled={page === 1 || bedsInfo.pagination.totalPages === 1} >Previous</Button>
                                    <Badge className="text-sm" variant={"secondary"} >1/1</Badge>
                                    <Button size={"sm"} onClick={() => setPage(page + 1)} disabled={page === bedsInfo.pagination.totalPages || bedsInfo.pagination.totalPages === 1}>Next</Button>
                                </div>
                            </>
                        )
                    }
                </> : <NoData />
            }</main>

    );
}