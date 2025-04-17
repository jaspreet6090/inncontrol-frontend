"use client";

import Footer from "@/components/global/footer";
import Header from "@/components/global/header";
import Loader from "@/components/global/loader";
import Aside from "@/components/global/aside";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const currentUser = useGetCurrentUser();
  console.log(currentUser.data);
  return (
    <>
      <Header />
      <div className="flex items-start ">
        {currentUser.data && <Aside />}
        <main className="flex-1">
          {currentUser.isLoading ? (
            <Loader />
          ) : !currentUser.data ? (
            <Navigate />
          ) : (
            <>
              <div className="min-h-[calc(var(--screen-dvh)-var(--header-height))] ">
                {children}
              </div>

              <Footer />
            </>
          )}
        </main>
      </div>
    </>
  );
};

export default Layout;

const Navigate = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace("/sign-in");
  }, [router]);

  return null;
};
