import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import TanstackProvider from "@/providers/tanstack-provider";
import { Toaster } from "@/components/ui/sonner";
import Header from "@/components/global/header";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "InnControl",
  description: "InnControl is a platform for hostel management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} inter antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
            disableTransitionOnChange
        >
        <TanstackProvider>
        {children}</TanstackProvider>
        </ThemeProvider>
       <Toaster
       position="top-right"
       richColors
       
       />
      </body>
    </html>
  );
}
