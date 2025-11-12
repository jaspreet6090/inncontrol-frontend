import ReactSelect from "@/components/ui/react-select";
import getMonthYearOptions, { extractMonthYear, getMonthNameFromNumber } from "@/helpers/getMonthsYearOptions";
import { useCallback, useMemo, useState } from "react";
import useGetMonthlyTransactions from "../../_hooks/use-get-monthly-transactions";
import { MultiValue, SingleValue } from "react-select";
import Loader from "@/components/global/loader";
import ReactTable from "@/components/react-table/table";
import { Colunmns, Icons } from "./columns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DownloadInfluencersList from "./donwload-finance-dialog";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";


type TFilterOptions = {
    month?: number;
    year?: number;
    limit?: number;
    guestName?: string;
    type?: string | 'All';
};
type Option = {
    value: string;
    label: string;
};


export default function MonthlyTransactionTable({ currentUser }: { currentUser: TUser }) {
    const symbol = useUserCurrencySymbol()
    const [showGuestDetails, setShowGuestDetails] = useState<boolean>(false);
    const columns = Colunmns(showGuestDetails)
    const [currentView, setCurrentView] = useState<"table" | "card">("table");
    const { createdAt, propertyId } = currentUser;
    const [queryName, setQueryName] = useState<string>("");
    const [filterOptions, setFilterOptions] = useState<TFilterOptions>({
        limit: 10,
        //get current month and year
        month: (new Date().getMonth() + 1) || undefined,
        year: new Date().getFullYear() || undefined,
        guestName: undefined,
        type: 'All'
    });

    const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, } = useGetMonthlyTransactions(filterOptions, propertyId);
    const monthYearOptions = useMemo(() => {
        return getMonthYearOptions(createdAt ?? "");
    }
        , [createdAt]);


    const handleMonthChange = useCallback((newValue: SingleValue<Option> | MultiValue<Option>) => {
        if (newValue && 'value' in newValue) {
            const { month, year } = extractMonthYear(newValue.value);
            setFilterOptions((prev) => ({
                ...prev,
                month,
                year,
            })
            );
        }
    }, []);


    const allTransactions = useMemo(() => {
        return data?.pages.flatMap((page) => page.data) ?? [];
    }, [data]);

    return (
        <div className=" space-y-8 grid grid-cols-1">
            <section className="section-style ">
                <div className="flex items-center flex-wrap justify-between  gap-4 ">
                    <h2>{getMonthNameFromNumber(data?.pages[0]?.month ?? 0)}&apos;{data?.pages[0]?.year}</h2> <span>-</span>  <h2>Monthly Transactions</h2>

                    <DownloadInfluencersList propertyId={propertyId} />
                    <Button variant={"outline"} onClick={() => setCurrentView((prev) => prev === "table" ? "card" : "table")} className="whitespace-nowrap">
                        {currentView === "table" ? "Card View" : "Table View"}
                    </Button>
                </div>

                <div className=" mt-6">
                    {isLoading ? (
                        <Loader />
                    ) : (
                        data && (
                            <div className="flex gap-8 overflow-x-auto">
                                {/* Total Income Card */}
                                <div className="section-style flex items-start flex-col gap-3 w-80 flex-shrink-0 ">
                                    <span className="font-bold text-xl lg:text-3xl">
                                        {symbol}{data?.pages[0]?.totalAmount.toLocaleString()}
                                    </span>
                                    <span className="text-base lg:text-lg font-medium">
                                        Total Income {getMonthNameFromNumber(data?.pages[0]?.month ?? 0)}&apos;{data?.pages[0]?.year}
                                    </span>
                                </div>

                                {/* Total Transactions Card */}
                                <div
                                    className="section-style flex items-start flex-col gap-3 w-80 flex-shrink-0"
                                >
                                    <span className="font-bold text-xl lg:text-3xl">
                                        {data?.pages[0]?.data.length ?? 0}
                                    </span>
                                    <span className="text-base lg:text-lg font-medium">
                                        Total Transactions
                                    </span>
                                </div>



                            </div>
                        )
                    )}
                </div>
            </section >
            <section className="section-style ">



                <div className="flex flex-wrap md:items-center md:justify-end gap-4 mb-4">
                    {
                        (filterOptions.guestName || filterOptions.month !== new Date().getMonth() + 1 || filterOptions.year !== new Date().getFullYear()
                            || filterOptions.type
                            !== 'All'
                        ) && <Button
                            className="w-fit" onClick={() => {
                                setFilterOptions({
                                    limit: 10,
                                    //get current month and year
                                    month: getMonthNameFromNumber(new Date().getMonth() + 1) ? new Date().getMonth() + 1 : undefined,
                                    year: new Date().getFullYear(),
                                    guestName: undefined,
                                    type: 'All'
                                });
                                setQueryName("");
                            }}>Clear Filter</Button>
                    }
                    <div className="flex gap-2 items-center flex-wrap">
                        <Input type="text" className="w-64 " placeholder="Search by Guest Name" value={queryName} onChange={(e) => setQueryName(e.target.value)} />
                        <Button onClick={() => setFilterOptions((prev) => ({ ...prev, guestName: queryName }))}>Search</Button>
                    </div>
                    <ReactSelect isClearable={false} options={["All", "rent", "mess", "penalty", "adjustment", "security"].map((option) => ({ value: option, label: option.charAt(0).toUpperCase() + option.slice(1) }))} placeholder="Select Type" className="w-32" onChange={(newValue) => {
                        if (newValue && 'value' in newValue) {
                            setFilterOptions((prev) => ({
                                ...prev,
                                type: newValue.value,
                            }));
                        }
                    }} value={filterOptions.type ? { label: filterOptions.type.charAt(0).toUpperCase() + filterOptions.type.slice(1), value: filterOptions.type } : undefined} />

                    <ReactSelect isClearable={false} value={filterOptions.month && filterOptions.year ? { label: `${getMonthNameFromNumber(filterOptions.month)} ${filterOptions.year}`, value: `${filterOptions.month}-${filterOptions.year}` } : undefined} options={monthYearOptions.map((option) => ({ value: option, label: option }))} placeholder="Select Month & Year" className="max-w-64" onChange={handleMonthChange} />
                    <Button variant={showGuestDetails ? "default" : "outline"} onClick={() => setShowGuestDetails((prev) => !prev)} className="whitespace-nowrap">
                        {showGuestDetails ? "Hide" : "Show"} Guest Details
                    </Button>
                </div>




                {
                    isLoading ? (
                        <div className="">
                            <Loader parentClassName="min-h-72" />
                        </div>
                    ) : isError ? (
                        <div className="text-red-500">Error loading transactions.</div>
                    ) : allTransactions && (
                        <div>
                            {
                                currentView === "card" ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {
                                        allTransactions?.map((transaction) => {
                                            return (
                                                <CardView symbol={symbol} key={transaction._id} transaction={transaction} showGuestDetails={showGuestDetails} />
                                            )
                                        })
                                    }

                                </div> :
                                    <ReactTable columns={columns} data={allTransactions} />
                            }

                            {
                                hasNextPage ? (
                                    <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="mt-4 mx-auto block">
                                        {isFetchingNextPage
                                            ? "Loading more..."
                                            : "Load More"}
                                    </Button>
                                ) : <p className="text-center mt-8 text-xs text-muted-foreground">End of data</p>
                            }
                        </div>
                    )
                }
            </section>
        </div >
    );
}


function CardView({ transaction, showGuestDetails, symbol }: { transaction: TTransaction, showGuestDetails: boolean, symbol?: string }) {

    return (

        <div className=" rounded-xl shadow-md p-4 flex flex-col gap-3 border hover:shadow-lg transition-shadow">
            {/* Header row: Guest + Amount */}
            <div className="flex items-start justify-between">
                <div className="flex flex-col">
                    <Link
                        href={`/guest/${transaction.guestId}`}
                        className="font-semibold text-blue-600 hover:underline capitalize"
                    >
                        {transaction.guestName ?? "N/A"}
                    </Link>

                    {showGuestDetails && (
                        <div className="text-sm text-muted-foreground">
                            <p>Floor: {transaction.floorName ?? "N/A"}</p>
                            <p>Room: {transaction.roomNumber ?? "N/A"}</p>
                            <p>Bed: {transaction.bedNumber ?? "N/A"}</p>
                        </div>
                    )}
                </div>

                <div className="text-right">
                    <p className="font-bold text-lg">
                        {symbol} {transaction.amount.toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {transaction.date ? format(new Date(transaction.date), "PP") : "N/A"}
                    </p>
                </div>
            </div>

            {/* Type */}
            <div>
                <Badge variant="secondary" className="capitalize text-sm">
                    {Icons[transaction.type] ?? "❔"} {transaction.type ?? "N/A"}
                </Badge>
            </div>

            {/* Extra details */}
            <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                <p>Note: {transaction.note ?? "N/A"}</p>
                <p>Method: {transaction.method ?? "N/A"}</p>
            </div>
        </div>
    )
}