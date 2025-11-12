"use client";
import NoData from "@/components/global/no-data";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function BarGraph({
  data,
}: {
  data: {
    month: string;
    total: number;
  }[];
}) {
  if (data.length === 0)
    return (
      <div className="border rounded-lg p-4">
        <NoData />
      </div>
    );

  return (
    <div className="border py-4 sm:p-6 rounded-lg min-h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
          <Legend />
          <Bar dataKey="total" fill="#e76f51 " />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  const symbol = useUserCurrencySymbol()
  if (active && payload && payload.length) {
    return (
      <div className="bg-accent border rounded-md w-32 p-2 shadow text-sm">
        <p className="font-semibold">{label}</p>
        <p> {symbol}{payload[0].value}</p>
      </div>
    );
  }

  return null;
}
