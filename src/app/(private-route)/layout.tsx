"use client";

import Footer from "@/components/global/footer";
import Header from "@/components/global/header";
import Aside from "@/components/global/aside";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import Loader from "@/components/global/loader";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FaWhatsapp } from "react-icons/fa6";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Link from "next/link";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

const phoneNumber = `919795997070`
const Layout = ({ children }: { children: React.ReactNode }) => {
  const currentUser = useGetCurrentUser();
  const clearPropertyId = usePropertyIdStore((s) => s.clearPropertyId);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    //redirect to propert page
    if (pathname === "/properties" && currentUser.data?.propertyIds?.length === 1) {
      router.replace(`/properties/${currentUser.data.propertyIds[0]}`);
    }

    // Clear propertyId when navigating to /dashboard or /properties
    if (pathname === "/dashboard" || pathname === "/properties" || pathname === "/" || pathname === "/financial") {
      clearPropertyId();
    }
  }, [clearPropertyId, pathname, router, currentUser.data?.propertyIds]);

  return (
    <>
      <Header fullView={false} />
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
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button className="fixed bottom-4 right-4 w-fit z-50 size-12 sm:hover:scale-110
               rounded-full bg-[#25d366] hover:bg-[#25d366] " size={"icon"} >
                      <Link href={`https://wa.me/${phoneNumber}`} target="_blank" rel="noopener noreferrer" ><FaWhatsapp className="text-white size-6" /></Link>
                    </Button>

                  </TooltipTrigger>
                  <TooltipContent>Contact on WhatsApp</TooltipContent>
                </Tooltip>
              </TooltipProvider>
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
