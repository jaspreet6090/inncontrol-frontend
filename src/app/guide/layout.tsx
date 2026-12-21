import Footer from "@/components/global/footer";
import Header from "@/components/global/header";

// Public for everyone, signed in or not: no redirect, unlike the (public-route) and (auth-route) groups.
export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="bg-background min-h-[calc(var(--screen-dvh)-var(--header-height))]">{children}</main>
      <Footer />
    </>
  );
}
