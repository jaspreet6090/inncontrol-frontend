"use client";

import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { Sparkle } from "lucide-react";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";

import useGetProperty from "../_hooks/use-get-property";
import useGetDashboardMetrics from "../_hooks/use-get-dashboard";
import UseGetAnalytics from "../_hooks/use-get-analytics";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

const snapPoints = [0.5, 1];

export function AiAnalysisDrawer() {
    const [open, setOpen] = useState(false);
    const [analytics, setAnalytics] = useState<string | null>(null);
    const [snap, setSnap] = useState<number | string | null>(snapPoints[0]);

    const propertyId = usePropertyIdStore((state) => state.propertyId);

    const { data: propertyData, isLoading: propertyLoading } = useGetProperty();
    const { data: dashboardMetricsData, isLoading } =
        useGetDashboardMetrics(propertyId ?? "");

    const { mutate: getAnalytics, isPending, isError } =
        UseGetAnalytics(setAnalytics);

    const property = propertyData?.property;

    /** ✅ Memoized prompt */
    const prompt = useMemo(() => {
        if (!property || !dashboardMetricsData) return "";

        return `
property:
${JSON.stringify(property, null, 2)}

dashboard_metrics:
${JSON.stringify(dashboardMetricsData, null, 2)}

output_format:
{
  "report_title": "Property Performance Report – {{current_month}}",
  "sections": [
    "Occupancy Summary",
    "Financial Summary",
    "Month-over-Month Comparison",
    "Key Insights",
    "Alerts",
    "Recommendations",
    "Overall Performance Rating",
    "Next Month Outlook"
  ],
  "rating_scale": "1_to_5_stars"
}

instructions:
"Calculate all percentages and growth rates.
Use clear business language.
Highlight risks with warning icons.
Provide concise, actionable recommendations.
Return output in React Markdown string."
`;
    }, [property, dashboardMetricsData]);

    /** ✅ Fetch only when drawer opens */
    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);

        if (isOpen && !analytics && prompt) {
            getAnalytics(prompt);
        }

        if (!isOpen) {
            setAnalytics(null);
        }
    };

    return (
        <Drawer
            open={open}
            onOpenChange={handleOpenChange}
            snapPoints={snapPoints}
            activeSnapPoint={snap}
            setActiveSnapPoint={setSnap}
        >
            <DrawerTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Sparkle className="w-4 h-4 animate-pulse" />
                    Get AI Analytics
                </Button>
            </DrawerTrigger>

            <DrawerContent className="mx-auto max-w-4xl">
                <div className="flex h-full flex-col">
                    {/* Header */}
                    <DrawerHeader className="gap-2">
                        <DrawerTitle className="text-2xl lg:text-3xl">
                            AI-Powered Analytics
                        </DrawerTitle>
                        <DrawerDescription>
                            Actionable insights generated from your property data
                        </DrawerDescription>
                    </DrawerHeader>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-4 pb-4">
                        {isLoading || propertyLoading || isPending ? (
                            <div className="flex h-full items-center justify-center">
                                <p className="text-muted-foreground animate-pulse">
                                    Analyzing your data…
                                </p>
                            </div>
                        ) : isError ? (
                            <div className="flex h-full items-center justify-center">
                                <p className="text-destructive">
                                    Failed to generate analytics. Please try again.
                                </p>
                            </div>
                        ) : analytics ? (
                            <article className="prose prose-sm max-w-none dark:prose-invert">
                                <ReactMarkdown>{analytics}</ReactMarkdown>
                            </article>
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <p className="text-muted-foreground">
                                    No analytics generated yet.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <DrawerFooter className="border-t">
                        <DrawerClose asChild>
                            <Button variant="outline" className="ml-auto">
                                Close
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
