// src/app/client-layout.tsx
"use client";

import { useSettings } from "@/contexts/settings-context";
import { cn } from "@/lib/utils";
import Header from "@/components/layout/header";
import { Toaster } from "@/components/ui/toaster";
import { usePathname } from "next/navigation";
import AppSidebar from "@/components/layout/app-sidebar";
import { useAuth } from "@/contexts/auth-context";
import { FirebaseErrorListener } from "@/components/FirebaseErrorListener";


export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, language } = useSettings();
  const { isLoggedIn } = useAuth();
  const pathname = usePathname();
  
  const authPages = ['/login', '/signup', '/interests'];
  const isAuthPage = authPages.includes(pathname);

  if (isAuthPage || !isLoggedIn) {
      return (
         <div
            className={cn(
            'min-h-screen bg-background font-body antialiased'
            )}
            data-theme={theme}
            key={`${theme}-${language}`}
        >
            <Header />
            <main className="flex-1 w-full">{children}</main>
            <Toaster />
            <FirebaseErrorListener />
        </div>
      )
  }

  return (
      <div
        className={cn(
          'min-h-screen bg-background font-body antialiased'
        )}
        data-theme={theme}
        key={`${theme}-${language}`}
      >
        <div className="flex">
            <AppSidebar />
            <div className="flex flex-col flex-1">
                <Header />
                <main className="flex-1 w-full p-4 md:p-8">{children}</main>
            </div>
        </div>
        <Toaster />
        <FirebaseErrorListener />
      </div>
  );
}
