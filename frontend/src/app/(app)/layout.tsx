"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Atom,
  LayoutDashboard,
  LogOut,
  BookOpen,
  Bell,
  User,
  Settings,
  MessageCircle,
  Users,
  LogIn,
  UserPlus,
  Home,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/components/ui/button";
import { GlobalSearchBar } from "@/components/shared/GlobalSearchBar";
import { fetchApi } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, logout } = useAuthStore();
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    async function fetchProfileAvatar() {
      if (token && user?.id) {
        try {
          const profileData = await fetchApi(`/profiles/${user.id}`);
          if (profileData?.avatar_url) {
            setAvatarUrl(profileData.avatar_url);
          }
        } catch {
          // ignore
        }
      }
    }
    fetchProfileAvatar();
  }, [token, user?.id]);

  const navItems = useMemo(() => {
    if (token) {
      return [
        { href: "/questions", label: "Home", icon: Home },
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/discussions", label: "Communities", icon: Users },
        { href: "/learn", label: "Learn", icon: BookOpen },
        { href: "/profile", label: "My Profile", icon: User },
      ];
    }

    return [
      { href: "/questions", label: "Home", icon: Home },
      { href: "/discussions", label: "Communities", icon: Users },
      { href: "/learn", label: "Learn", icon: BookOpen },
      { href: "/login", label: "Login", icon: LogIn },
      { href: "/register", label: "Register", icon: UserPlus },
    ];
  }, [token]);

  const isActive = (href: string) => {
    if (href === "/questions") {
      return (
        pathname === "/" ||
        pathname === "/questions" ||
        pathname.startsWith("/questions/")
      );
    }
    if (href === "/discussions") {
      return pathname.startsWith("/discussions");
    }
    if (href === "/learn") {
      return pathname.startsWith("/learn");
    }
    if (href === "/dashboard") {
      return pathname.startsWith("/dashboard");
    }
    if (href === "/profile") {
      return pathname.startsWith("/profile");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex min-h-screen flex-col font-sans bg-[#0B0B0F] text-foreground">
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-white/5 bg-[#0B0B0F]/90 backdrop-blur-md px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <Atom className="h-6 w-6 text-primary" />
            <span className="font-bold">SIA Quantum Community</span>
          </Link>
        </div>
        <div className="flex-1 flex justify-center max-w-md mx-4">
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          {token ? (
            <>
              <Link href="/notifications">
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-[#8B5CF6] rounded-full border border-[#0B0B0F]"></span>
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="relative h-8 w-8 rounded-full focus:outline-none shrink-0">
                  <Avatar className="h-8 w-8">
                    {avatarUrl && (
                      <AvatarImage src={avatarUrl} alt={user?.username} />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary uppercase text-xs">
                      {(user?.full_name || user?.username || "Q").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 bg-[#17171E] border border-white/5 rounded-xl p-1 shadow-2xl text-foreground"
                >
                  <div className="px-2 py-1.5 text-sm font-normal text-foreground">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.full_name || user?.username}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator className="-mx-1 my-1 h-px bg-white/5" />
                  <DropdownMenuItem
                    className="cursor-pointer flex items-center p-2 rounded-lg hover:bg-white/5 text-sm font-medium transition-colors"
                    onClick={() => router.push("/profile")}
                  >
                    <User className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>My Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer flex items-center p-2 rounded-lg hover:bg-white/5 text-sm font-medium transition-colors"
                    onClick={() => router.push("/profile/edit")}
                  >
                    <Settings className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>Edit Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="-mx-1 my-1 h-px bg-white/5" />
                  <DropdownMenuItem
                    className="cursor-pointer text-red-400 focus:text-red-300 flex items-center p-2 rounded-lg hover:bg-red-500/10 focus:bg-red-500/10 text-sm font-medium transition-colors"
                    onClick={(e) => {
                      e.preventDefault();
                      router.push("/questions");
                      setTimeout(() => {
                        logout();
                      }, 100);
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-64 flex-col border-r border-white/5 bg-[#101014] md:flex">
          <nav className="flex-1 space-y-2 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-[#8B5CF6]/10 text-[#8B5CF6]"
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-[#8B5CF6]" : "text-gray-400"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
