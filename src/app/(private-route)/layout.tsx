"use client";

import Footer from "@/components/global/footer";
import Header from "@/components/global/header";
import Loader from "@/components/global/loader";
import { useCurrentUser } from "@/hooks/use-get-current-user";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const currentUser = useCurrentUser();

  return (
    <>
    <Header/>
    <main className="bg-neutral-100 min-h-[calc(var(--screen-dvh)-var(--header-height))]  py-12">
      {currentUser.isLoading ? (
        <Loader />
      ) : currentUser.data ? (
        children
      ) : (
        <Navigate />
      )}
    </main>
    <Footer/>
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
