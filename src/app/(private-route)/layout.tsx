"use client";

import Footer from "@/components/global/footer";
import Header from "@/components/global/header";
import Aside from "@/components/global/aside";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import Loader from "@/components/global/loader";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const currentUser = useGetCurrentUser();
  console.log(currentUser.data);
  return (
    <>
      <Header  fullView={false}/>
      <div className="flex items-start ">
        {currentUser.data && <Aside />}
        <div className="flex-1">
          {currentUser.isLoading ? (
            <div className="flex h-[50vh]  justify-center items-center">
              <Loader />
            </div>
          ) : currentUser.data ? (
            <>
              <main className="min-h-[calc(var(--screen-dvh)-var(--header-height))] mb-24">
                {children}
              </main>
              <Footer />
            </>
          ) : (
            <Navigate />
          )}
        </div>
      </div>
    </>
  );
};

export default Layout;

const Navigate = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/sign-in?state=${window.location.href}`);
  }, [router]);

  return null;
};
