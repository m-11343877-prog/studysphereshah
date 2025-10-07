// components/layout/header.tsx
'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  User,
  LogOut,
  LayoutGrid,
  Info,
  Trophy,
  Users,
  GraduationCap,
  CircleDollarSign,
  ChevronUp,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import Logo from './logo';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useTranslation } from '@/hooks/use-translation';
import { useAuth } from '@/contexts/auth-context';
import { cn } from '@/lib/utils';
import { useSettings } from '@/contexts/settings-context';
import { Progress } from '../ui/progress';
import { getLevelProgress } from '@/lib/level-system';


export default function Header() {
  const { isLoggedIn, user, logout, loading } = useAuth();
  const { t } = useTranslation();
  const pathname = usePathname();
  const { theme, setTheme } = useSettings();

  const handleLogout = () => {
    logout();
  };
  
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  
  const authPages = ['/login', '/signup', '/interests'];
  const isAuthPage = authPages.includes(pathname);
  const showAppLayout = isLoggedIn && !isAuthPage;

  // Don't render header on auth pages if not logged in
  if (isAuthPage && !isLoggedIn) {
      return null;
  }
  
  // Don't render the main app header if not logged in and not on an auth page
  if (!isLoggedIn && !isAuthPage) {
      return (
        <header className="sticky top-0 z-40 w-full border-b bg-background/50 px-4 backdrop-blur-lg sm:px-6 h-[60px] flex items-center shadow-sm">
            <div className="flex items-center gap-6 text-sm font-medium">
                <Link href="/" className="flex items-center gap-2">
                    <GraduationCap className="h-7 w-7 text-primary" />
                    <span className="text-xl font-bold">StudySphere</span>
                </Link>
            </div>
             <div className="flex items-center gap-2 ml-auto">
                <Button variant="ghost" asChild>
                    <Link href="/login">{t('header.login')}</Link>
                </Button>
                <Button asChild>
                    <Link href="/login">{t('header.signup')}</Link>
                </Button>
            </div>
        </header>
      )
  }

  // If loading or not logged in, render minimal header
  if (loading || !isLoggedIn || !user) {
      return (
        <header className="sticky top-0 z-40 w-full border-b bg-background/50 px-4 backdrop-blur-lg sm:px-6 h-[60px] flex items-center shadow-sm">
             <Link href="/" className="flex items-center gap-2">
                <GraduationCap className="h-7 w-7 text-primary" />
                <span className="text-xl font-bold">StudySphere</span>
            </Link>
        </header>
      );
  }

  
  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/discussions", label: t('header.discussions'), icon: MessageSquare },
    { href: "/leaderboard", label: t('header.leaderboard'), icon: Trophy },
    { href: "/people", label: t('header.people'), icon: Users },
    { href: "/about", label: t('header.about'), icon: Info },
  ];

  const levelProgress = getLevelProgress(user.exp);


  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card/80 px-4 backdrop-blur-lg sm:px-6 h-[60px] flex items-center shadow-sm">
      <div className="md:hidden">
        <Sheet>
            <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
            </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0">
            <SheetHeader className="p-4 border-b">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <SheetDescription className="sr-only">
                    A list of links to navigate the application.
                </SheetDescription>
                <Link href="/" className="flex items-center gap-2">
                    <Logo />
                    <span className="text-lg font-bold">StudySphere</span>
                </Link>
            </SheetHeader>
            <nav className="grid gap-2 p-4">
                {navLinks.map(link => (
                    <Link key={link.href} href={link.href} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                        {link.icon && <link.icon className="h-5 w-5" />}
                        {link.label}
                    </Link>
                ))}
                <Link href="/posts" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                <PlusCircle className="h-5 w-5" />
                {t('header.share')}
                </Link>
            </nav>
            </SheetContent>
        </Sheet>
      </div>

      <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          {/* This part is empty because the sidebar has the logo and main nav */}
      </div>

      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-3 rounded-full bg-muted/50 px-3 py-1.5 text-sm font-medium">
            <div className="flex items-center gap-2">
                <span className="font-semibold">Lvl {user.level}</span>
            </div>
            <Progress value={levelProgress.progressPercentage} className="w-20 h-1.5" />
        </div>
        <Link href="/shop" className="flex items-center gap-2 rounded-full bg-muted/50 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted">
            <CircleDollarSign className="h-5 w-5 text-yellow-500" />
            <span className="font-semibold">{user.studyBucks}</span>
            <span className="text-muted-foreground">StudyBucks</span>
        </Link>
        <Button variant="outline" size="sm" asChild>
            <Link href="/posts">
                <PlusCircle className="mr-2 h-4 w-4" />
                {t('header.share')}
            </Link>
        </Button>
        
        <Button variant="ghost" size="icon" className="rounded-full" onClick={toggleTheme}>
            <i className={cn("fas", theme === 'dark' ? "fa-sun" : "fa-moon")}></i>
            <span className="sr-only">Toggle theme</span>
        </Button>
        
        <Button variant="ghost" size="icon" className="rounded-full">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Toggle notifications</span>
        </Button>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatarUrl} alt={user.displayName} />
                <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t('header.user_menu.my_account')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/profile" className="flex items-center gap-2"><User className="h-4 w-4" />{t('header.user_menu.profile')}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/settings" className="flex items-center gap-2"><Settings className="h-4 w-4" />{t('header.user_menu.settings')}</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2"><LogOut className="h-4 w-4" />{t('header.user_menu.logout')}</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

    