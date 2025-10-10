// src/components/layout/app-sidebar.tsx
"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { usePathname } from "next/navigation";
import Link from 'next/link';
import { useTranslation } from "@/hooks/use-translation";
import { LayoutGrid, MessageSquare, Trophy, Info, PlusCircle, Settings, LogOut, Users, BookHeart, ShoppingBag, Home, Sparkles, Award as AwardIcon } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

const AppSidebar = () => {
    const pathname = usePathname();
    const { t } = useTranslation();
    const { logout } = useAuth();
    
    const menuItems = [
        { href: "/", label: "Home", icon: Home },
        { href: "/discussions", label: t('header.discussions'), icon: MessageSquare },
        { href: "/posts", label: t('header.share'), icon: PlusCircle },
        { href: "/motivation", label: "Motivation", icon: Sparkles },
        { href: "/shop", label: t('header.shop'), icon: ShoppingBag },
        { href: "/leaderboard", label: t('header.leaderboard'), icon: Trophy },
        { href: "/awards", label: "Awards", icon: AwardIcon },
        { href: "/people", label: t('header.people'), icon: Users },
        { href: "/about", label: t('header.about'), icon: Info },
    ];
    
    const bottomMenuItems = [
        { href: "/settings", label: t('header.user_menu.settings'), icon: Settings },
        { onClick: logout, label: t('header.user_menu.logout'), icon: LogOut },
    ]

    return (
        <aside className="w-60 flex-col h-screen sticky top-0 bg-[hsl(348_31%_15%)] text-white p-4 hidden md:flex border-r border-border/20">
          <div className="p-4 mb-4 border-b border-white/10">
             <Link href="/" className="flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                    <BookHeart className="text-primary h-5 w-5" />
                </div>
                <span className="text-lg font-bold font-headline text-white">
                    StudySphere
                </span>
            </Link>
          </div>
        <nav className="flex flex-col flex-1">
          <ul className="flex-1 space-y-1">
            {menuItems.map(item => (
                <li key={item.href}>
                    <Link href={item.href}>
                        <span className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white",
                            (pathname === item.href) && "bg-white/10 text-white"
                        )}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                        </span>
                    </Link>
                </li>
            ))}
          </ul>
           <ul className="space-y-1">
            {bottomMenuItems.map(item => (
                <li key={item.label}>
                    {item.href ? (
                        <Link href={item.href}>
                             <span className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white",
                                pathname.startsWith(item.href) && "bg-white/10 text-white"
                            )}>
                                <item.icon className="h-4 w-4" />
                                <span>{item.label}</span>
                            </span>
                        </Link>
                    ) : (
                         <button onClick={item.onClick} className="w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white">
                            <item.icon className="h-4 w-4" />
                            <span>{item.label}</span>
                        </button>
                    )}
                </li>
            ))}
          </ul>
        </nav>
      </aside>
    );
}

export default AppSidebar;