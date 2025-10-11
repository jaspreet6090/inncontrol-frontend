import { useMemo } from "react";
import useFetchConfig from "@/hooks/fetch-config";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

export default function useUserCurrencySymbol(): string {
  const currentUser = useGetCurrentUser();
  const config = useFetchConfig();

  const symbol = useMemo(() => {
    const currency = currentUser?.data?.currency || "INR";
    return config.data?.currencies?.[currency]?.symbol || "₹";
  }, [currentUser?.data?.currency, config.data]);

  return symbol;
}
