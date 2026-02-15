import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import { ConvexClientProvider } from "@/components/convex-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mission Control — Maine Klaw",
  description: "AI Agent Command Center powered by OpenClaw",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <ConvexClientProvider>
          <TooltipProvider>
            <div className="min-h-screen flex flex-col">
              <Nav />
              <main className="flex-1 p-4 md:p-6 max-w-[1400px] mx-auto w-full">
                {children}
              </main>
            </div>
          </TooltipProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
