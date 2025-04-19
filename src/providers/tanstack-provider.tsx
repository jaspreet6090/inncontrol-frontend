"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import useGetCurrentUser from "@/hooks/use-get-current-user";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useAuthStore } from "@/app/(auth-route)/_hooks/auth-store";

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

  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools initialIsOpen={false} />
      <Init />
      {children}
    </QueryClientProvider>
  );
};

export default TanstackProvider;

const Init = () => {
  useGetCurrentUser();

  return null;
};
