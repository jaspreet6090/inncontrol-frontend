import Footer from "@/components/global/footer";
import Header from "@/components/global/header"

export default function Layout({children}: {children: React.ReactNode}) {
    return (
      <>
      <Header varient="public-property-route"/>
        <main className="bg-background min-h-[calc(var(--screen-dvh)-var(--header-height))]  py-12 ">
            {children}
        </main>
        <Footer/>
        </>
    );
}