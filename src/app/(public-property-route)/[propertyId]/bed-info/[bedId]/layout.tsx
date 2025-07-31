import AsideMenu from "./_components/aside-bed";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (  
        <section className="relative  md:flex p-4 items-start ">
            <AsideMenu />
            <main className="flex-1">
                {children}
            </main>
        </section>
    );
}