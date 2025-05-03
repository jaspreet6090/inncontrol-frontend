"use client";
import Footer from "@/components/global/footer";
import Header from "@/components/global/header";
import Loader from "@/components/global/loader";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const currentUser = useGetCurrentUser();
  return (
    <>
      <Header />
      <main className="min-h-[calc(var(--screen-dvh)-var(--header-height))] container py-12">
        {currentUser.isLoading ? (
          <Loader />
        ) : currentUser.data ? (
          <Navigate />
        ) : (
          children
        )}
      </main>
      <Footer />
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
