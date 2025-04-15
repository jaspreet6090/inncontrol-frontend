import Footer from "@/components/global/footer";
import Header from "@/components/global/header"

export default function Layout({children}: {children: React.ReactNode}) {
    return (
      <>
      <Header/>
        <main className="bg-background min-h-[calc(var(--screen-dvh)-var(--header-height))] container py-12 ">
            {children}
        </main>
        <Footer/>
        </>
    );
}