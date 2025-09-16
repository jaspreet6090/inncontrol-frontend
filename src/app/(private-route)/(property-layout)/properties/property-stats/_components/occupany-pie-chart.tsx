import AnimationLoader from "@/components/global/animation-loader";
import { PieChart, Pie, Legend, Tooltip, Cell } from "recharts";
import { FaBed } from "react-icons/fa";

export default function OccupancyPieChart({
  OccupiedBeds,
  TotalBeds,
}: {
  OccupiedBeds: number;
  TotalBeds: number;
  className?: string;
}) {
  const occupancyRate = ((OccupiedBeds / TotalBeds) * 100).toFixed(1);
  const vacantRate = (100 - parseFloat(occupancyRate)).toFixed(1);

  const data = [
    { name: "Occupied", value: OccupiedBeds },
    { name: "Vacant", value: TotalBeds - OccupiedBeds },
  ];

  const COLORS = ["#abff4f", "#ff9914"];

  return (
    <div className="bg-background rounded-lg border p-6 h-full w-full flex flex-col lg:flex-row items-center  gap-4 ">
      {TotalBeds === 0 ? (
        <div className="">
          <h2 className="text-xl">Occupancy Chart</h2>
          <AnimationLoader className=" h-64" />
          <p className="text-center text-xl font-semibold">
            OOPs! No Data Found
          </p>
        </div>
      ) : (
        <>
          <div className="relative w-[250px] h-[350px] flex justify-center items-center">
            <PieChart width={250} height={350}>
              <Pie
                dataKey="value"
                nameKey="name"
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={120}
                label
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend className="text-sm lg:text-base" />
            </PieChart>
            {/* Center Bed Icon */}
            <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
              <FaBed className=" text-4xl" />
            </div>
          </div>
          <div className=" space-y-2 text-center sm:text-lg">
            <div className="text-green-600 font-bold border rounded p-2">
              Occupancy {occupancyRate}%
            </div>
            <div className="text-[#778da9]  font-bold border rounded p-2">
              Vacancy: {vacantRate}%
            </div>
          </div>
        </>
      )}
    </div>
  );
}
