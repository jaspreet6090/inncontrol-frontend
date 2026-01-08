/* ================= BASE DATA ================= */

type CurrentMonthData = {
  total_beds: number;
  occupied_beds: number;
  vacant_beds: number;
  total_revenue: number;
  total_expenses: number;
};

type PreviousMonthData = {
  occupied_beds?: number;
  total_revenue?: number;
  total_expenses?: number;
};

/* ================= TASK FLAGS ================= */

type AnalysisTasks = {
  occupancy_analysis: boolean;
  financial_analysis: boolean;
  month_over_month_comparison: boolean;
  trend_detection: boolean;
  alerts_and_flags: boolean;
  recommendations: boolean;
  performance_rating: boolean;
  future_outlook: boolean;
};

/* ================= ALERT RULES ================= */

type AlertRules = {
  low_occupancy_threshold_percent: number; // e.g. 70
  expense_increase_threshold_percent: number; // e.g. 15
  profit_decline: boolean;
};

/* ================= OUTPUT CONFIG ================= */

type OutputFormat = {
  report_title: string;
  sections: readonly string[];
  rating_scale: "1_to_5_stars" | "1_to_10_score" | "percentage";
};

/* ================= MAIN CONTENT ================= */

type PropertyAnalyticsContent = {
  property_name: string;
  report_month: string;

  current_month_data?: CurrentMonthData;
  previous_month_data?: PreviousMonthData;

  tasks?: AnalysisTasks;
  alert_rules?: AlertRules;
  output_format?: OutputFormat;

  instructions?: string;
};

/* ================= REQUEST BODY ================= */

type PropertyAnalyticsRequest = {
  content: PropertyAnalyticsContent;
};
