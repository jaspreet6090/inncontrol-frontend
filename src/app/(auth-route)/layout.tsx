
import Footer from "@/components/global/footer";
import Header from "@/components/global/header";


const Layout = ({ children }: { children: React.ReactNode }) => {

  return (
    <>
    <Header/>
    <main className="min-h-[calc(var(--screen-dvh)-var(--header-height))] container py-12">
        {children}
    </main>
    <Footer/>
    </>
  );
};

export default Layout;

