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
    <main className="min-h-[calc(theme(height.screen-dvh)-theme(height.header))] container py-12">
      {currentUser.isLoading ? (
        <Loader />
      ) : currentUser.data ? (
        <Navigate />
      ) : (
        children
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
    router.replace("/dashboard");
  }, [router]);

  return null;
};
