"use client"; 
import Footer from "@/components/global/footer";
import Header from "@/components/global/header"
import Loader from "@/components/global/loader";
import Navigate from "@/components/global/navigate";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

export default function Layout({ children }: { children: React.ReactNode }) {
    const currentUser = useGetCurrentUser();

    return currentUser.isLoading ?
        <Loader /> : currentUser ? <Navigate route="/dashboard" /> : (<>
            <Header />
            <main className="bg-background min-h-[calc(var(--screen-dvh)-var(--header-height))]  py-12 ">
                {children}
            </main>
            <Footer />
        </>
        );
}