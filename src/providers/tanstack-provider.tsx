"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

const TanstackProvider = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(() => {
    return new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: Infinity,
          gcTime: Infinity,
          retry: false,
          refetchOnWindowFocus: false,
          refetchOnReconnect: false,
          refetchOnMount: false,
          retryOnMount: false,
          networkMode: "always",
        },
        mutations: { networkMode: "always" },
      },
    });
  });

  const isClient = typeof window !== "undefined";

  return (
    <QueryClientProvider client={queryClient}>
      {isClient && <ReactQueryDevtools initialIsOpen={false} />}
      {isClient && <Init />}
      {children}
    </QueryClientProvider>
  );
};

export default TanstackProvider;

const Init = () => {
  useGetCurrentUser();

  return null;
};
