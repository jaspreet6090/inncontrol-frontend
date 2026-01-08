import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

/* ================= METRIC GROUP TITLES ================= */

type MetricTitle =
  | "Revenue overview"
  | "Finance Summary"
  | "Occupancy overview";

/* ================= METRIC ITEM TITLES ================= */

interface DashboardMetricItem {
  title: string;
  value: number;
}

interface DashboardMetricGroup {
  title: MetricTitle;
  items: DashboardMetricItem[];
}

interface DashboardData {
  month: string;
  monthCollection: number;
  last6MonthsCollection: {
    month: string;
    total: number;
  }[];
  metrics: DashboardMetricGroup[];
}

export default function useGetDashboardMetrics(propertyId: string) {
  return useQuery({
    queryKey: ["dashboard-metrics", propertyId],
    queryFn: async () => {
      const response = await request<ApiResponse<DashboardData>>({
        url: `/dashboard`,
        params: {
          propertyId,
        },
      });
      console.log(response);
      return response.data;
    },
  });
}
