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
import { ScrollArea } from "@/components/ui/scroll-area";
import { TbSparkles } from "react-icons/tb";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";

import useGetProperty from "../_hooks/use-get-property";
import useGetDashboardMetrics from "../_hooks/use-get-dashboard";
import UseGetAnalytics from "../_hooks/use-get-analytics";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import useFetchConfig from "@/hooks/fetch-config";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import LoaderInfinity from "@/components/ui/loader";

const snapPoints = [0.8, 1];

export function AiAnalysisDrawer() {
    const { data: fetchConfig } = useFetchConfig();
    const currentUser = useGetCurrentUser();

    const currency =
        fetchConfig?.currencies[currentUser.data?.currency || "INR"];

    const [open, setOpen] = useState(false);
    const [analytics, setAnalytics] = useState<string | null>(null);
    const [snap, setSnap] = useState<number | string | null>(snapPoints[0.8]);

    const propertyId = usePropertyIdStore((state) => state.propertyId);

    const { data: propertyData, isLoading: propertyLoading } = useGetProperty();
    const { data: dashboardMetricsData, isLoading } =
        useGetDashboardMetrics(propertyId ?? "");

    const { mutate: getAnalytics, isPending, isError } =
        UseGetAnalytics(setAnalytics);

    const property = propertyData?.property;

    /* ================= PROMPT ================= */

    const prompt = useMemo(() => {
        if (!property || !dashboardMetricsData || !currency) return "";

        return `
You are a business analytics AI.

PROPERTY:
${JSON.stringify(property, null, 2)}

DASHBOARD_METRICS:
${JSON.stringify(dashboardMetricsData, null, 2)}

CURRENCY:
${JSON.stringify(currency, null, 2)}

SECTIONS TO INCLUDE:
1. Occupancy Summary
2. Financial Summary
3. Month-over-Month Comparison
4. Key Insights
5. Alerts (use ⚠️)
6. Recommendations (actionable)
7. Overall Performance Rating (⭐ 1–5)
8. Next Month Outlook

INSTRUCTIONS:
- Calculate all percentages and growth rates
- Use clear business language
- Highlight risks
- Keep it concise and scannable
- Return a properly formatted React Markdown report
`;
    }, [property, dashboardMetricsData, currency]);

    /* ================= HANDLERS ================= */

    const handleOpenChange = (isOpen: boolean) => {
        if (isPending) return;
        setOpen(isOpen);

        if (isOpen && !analytics && prompt) {
            getAnalytics(prompt);
        }

        if (!isOpen) {
            setAnalytics(null);
        }
    };

    /* ================= UI ================= */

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
                    <TbSparkles className="h-4 w-4 animate-pulse" />
                    Get AI Analytics
                </Button>
            </DrawerTrigger>

            <DrawerContent className="mx-auto max-w-4xl h-[100dvh]">
                <div className="flex h-full flex-col">

                    {/* ---------- HEADER ---------- */}
                    <DrawerHeader className="gap-2 ">
                        <div className="">
                            <DrawerTitle className="text-2xl lg:text-3xl">
                                AI-Powered Analytics
                            </DrawerTitle>
                            <DrawerDescription>
                                Actionable insights generated from your property data
                            </DrawerDescription>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button disabled={isLoading || isPending} variant="outline" onClick={() => setOpen(false)}>
                                Close
                            </Button>
                            <Button
                                disabled={isLoading || isPending}
                                onClick={() => getAnalytics(prompt)}
                            >
                                Re-Analyze
                            </Button>
                        </div>
                    </DrawerHeader>

                    {/* ---------- BODY ---------- */}
                    <div className="flex-1 min-h-0 px-4 pb-4">
                        {isLoading || propertyLoading || isPending ? (
                            <div className="flex flex-col gap-4 h-full items-center justify-center">
                                <LoaderInfinity />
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
                            <ScrollArea className="h-full pr-4">
                                <article className="prose prose-sm sm:prose-base max-w-none dark:prose-invert
  prose-headings:scroll-mt-24
  prose-h1:mb-4 prose-h2:mb-3 prose-h3:mb-2
  prose-p:leading-relaxed prose-p:my-3
  prose-ul:my-3 prose-li:my-1
  prose-strong:text-foreground
  prose-hr:my-6
">
                                    <ReactMarkdown
                                        components={{
                                            h1: ({ ...props }) => (
                                                <h1 className="text-2xl font-semibold mt-6 mb-4" {...props} />
                                            ),
                                            h2: ({ ...props }) => (
                                                <h2 className="text-xl font-semibold mt-5 mb-3" {...props} />
                                            ),
                                            h3: ({ ...props }) => (
                                                <h3 className="text-lg font-semibold mt-4 mb-2" {...props} />
                                            ),
                                            p: ({ ...props }) => (
                                                <p className="leading-relaxed my-3 text-muted-foreground" {...props} />
                                            ),
                                            ul: ({ ...props }) => (
                                                <ul className="list-disc pl-5 my-3 space-y-1" {...props} />
                                            ),
                                            ol: ({ ...props }) => (
                                                <ol className="list-decimal pl-5 my-3 space-y-1" {...props} />
                                            ),
                                            li: ({ ...props }) => <li className="ml-1" {...props} />,
                                            blockquote: ({ ...props }) => (
                                                <blockquote
                                                    className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground"
                                                    {...props}
                                                />
                                            ),
                                            hr: () => <hr className="my-6 border-muted" />,
                                            strong: ({ ...props }) => (
                                                <strong className="font-semibold text-foreground" {...props} />
                                            ),
                                        }}
                                    >
                                        {analytics}
                                    </ReactMarkdown>
                                </article>

                            </ScrollArea>
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <p className="text-muted-foreground">
                                    No analytics generated yet.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* ---------- FOOTER ---------- */}
                    <DrawerFooter className="border-t pb-4">
                        <DrawerClose asChild>
                            <Button disabled={isLoading || isPending} variant="outline" className="ml-auto">
                                Close
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>

                </div>
            </DrawerContent>
        </Drawer>
    );
}
