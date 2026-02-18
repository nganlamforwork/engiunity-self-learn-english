"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useLogout } from "@/hooks/features/use-auth-mutations";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { routes } from "@/utils/routes";
import { Bell, GraduationCap, LayoutDashboard, LogOut, Moon, Settings, Sun, User } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const Header = () => {
  const { setTheme } = useTheme();
  const { user, isAuthenticated } = useAuthStore();
  const { logout } = useLogout();
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header
      className={cn(
        "fixed top-0 z-40 w-full transition-all duration-300",
        isScrolled
          ? "border-b bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 py-2"
          : "bg-transparent py-4",
      )}
    >
      <div className="w-full mx-auto max-w-7xl px-4 flex items-center justify-between">
        <div className="flex items-center justify-between flex-1 relative">
          <div>
            <Link
              href="/"
              className="font-black text-md text-primary hover:scale-105 transition-transform inline-block"
            >
              Engiunity
            </Link>
          </div>
          
          <div className="hidden lg:flex gap-6 absolute left-1/2 transform -translate-x-1/2 ">
            {Object.entries(routes.pages.landingPage).map(([key, value]) => (
              <Link key={key} href={value.value} className="text-sm font-medium hover:text-primary transition-colors">
                {value.title}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Select defaultValue="Vietnamese">
              <SelectTrigger className="w-[80px] md:w-[100px] border-none shadow-none focus:ring-0 bg-transparent">
                <SelectValue placeholder="VIE" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Ngôn ngữ</SelectLabel>
                  <SelectItem value="Vietnamese">
                    <span className="mr-2">🇻🇳</span> VIE
                  </SelectItem>
                  <SelectItem value="English">
                    <span className="mr-2">🇬🇧</span> ENG
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Thay đổi giao diện</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>Sáng</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>Tối</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>Hệ thống</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {!mounted ? (
              <div className="w-20" />
            ) : !isAuthenticated ? (
              <div className="flex gap-2">
                <Link href="/log-in">
                  <Button variant="ghost" className="hidden sm:inline-flex">Đăng nhập</Button>
                </Link>
                <Link href="/sign-up">
                  <Button>Bắt đầu ngay</Button>
                </Link>
              </div>
            ) : (
              <>
                <Button variant="ghost" size="icon" className="rounded-full relative hidden sm:inline-flex">
                  <Bell className="h-[1.2rem] w-[1.2rem]" />
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 border-2 border-background"></span>
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full ml-2">
                      <Avatar className="h-9 w-9 border border-border">
                        <AvatarImage src={user?.profile?.avatarUrl} alt={user?.name} />
                        <AvatarFallback className="bg-primary-subtle text-primary text-xs">
                          {user?.name ? getInitials(user.name) : <User className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-semibold leading-none">{user?.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/learning/overview" className="cursor-pointer">
                        <GraduationCap className="mr-2 h-4 w-4" />
                        <span>Vào trang học</span>
                      </Link>
                    </DropdownMenuItem>
                    {(user?.role === "ADMIN" || user?.role === "SUPERADMIN") && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="cursor-pointer text-blue-600 focus:text-blue-600">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link href="/learning/settings/account" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Cài đặt hồ sơ</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      className="text-destructive cursor-pointer focus:text-destructive focus:bg-destructive/10"
                      onClick={logout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Đăng xuất</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
