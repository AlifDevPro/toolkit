"use client";

import { useState } from "react";
import Link from "next/link";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Settings, LogOut, Shield, Menu, X } from "lucide-react";

const navLinks = [
  { href: "/assignment", label: "Assignment" },
  { href: "/lab-report", label: "Lab Report" },
  { href: "/final-lab-report", label: "Final Lab Report" },
  { href: "/pdf-tools", label: "PDF Tools" },
  { href: "/about", label: "About" },
];

export default function Navbar({ session }: { session: Session | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-screen-xl items-center justify-between gap-4 px-4 py-3 sm:px-6 md:px-8">
        <Link href="/" className="shrink-0 font-heading text-lg font-semibold sm:text-xl">
          DIU Toolkit
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-5 lg:flex">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          ))}
          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative size-9 rounded-full sm:size-10">
                  <Avatar className="size-9 sm:size-10">
                    <AvatarImage src={session.user.image ?? undefined} alt={session.user.name ?? ""} />
                    <AvatarFallback className="text-white" style={{ backgroundColor: "#4f39f6" }}>
                      {session.user.name?.[0]?.toUpperCase() ?? session.user.email?.[0]?.toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{session.user.name ?? "User"}</p>
                    <p className="text-xs text-muted-foreground">{session.user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="hover:bg-[#4f39f6] hover:text-white focus:bg-[#4f39f6] focus:text-white">
                  <Link href="/profile" className="flex cursor-pointer items-center">
                    <User className="mr-2 size-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="hover:bg-[#4f39f6] hover:text-white focus:bg-[#4f39f6] focus:text-white">
                  <Link href="/settings" className="flex cursor-pointer items-center">
                    <Settings className="mr-2 size-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                {(session.user as { role?: string }).role === "admin" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="hover:bg-[#4f39f6] hover:text-white focus:bg-[#4f39f6] focus:text-white">
                      <Link href="/admin" className="flex cursor-pointer items-center">
                        <Shield className="mr-2 size-4" />
                        Admin Dashboard
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="text-red-600 hover:bg-red-500 hover:text-white focus:bg-red-500 focus:text-white">
                  <Link href="/api/auth/signout" className="flex cursor-pointer items-center">
                    <LogOut className="mr-2 size-4" />
                    Sign out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button size="sm">Login</Button>
            </Link>
          )}
        </div>

        {/* Mobile: avatar/login + hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          {session?.user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative size-9 rounded-full">
                  <Avatar className="size-9">
                    <AvatarImage src={session.user.image ?? undefined} alt={session.user.name ?? ""} />
                    <AvatarFallback className="text-white" style={{ backgroundColor: "#4f39f6" }}>
                      {session.user.name?.[0]?.toUpperCase() ?? session.user.email?.[0]?.toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{session.user.name ?? "User"}</p>
                    <p className="text-xs text-muted-foreground">{session.user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="hover:bg-[#4f39f6] hover:text-white focus:bg-[#4f39f6] focus:text-white">
                  <Link href="/profile" className="flex cursor-pointer items-center">
                    <User className="mr-2 size-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="hover:bg-[#4f39f6] hover:text-white focus:bg-[#4f39f6] focus:text-white">
                  <Link href="/settings" className="flex cursor-pointer items-center">
                    <Settings className="mr-2 size-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                {(session.user as { role?: string }).role === "admin" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="hover:bg-[#4f39f6] hover:text-white focus:bg-[#4f39f6] focus:text-white">
                      <Link href="/admin" className="flex cursor-pointer items-center">
                        <Shield className="mr-2 size-4" />
                        Admin Dashboard
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="text-red-600 hover:bg-red-500 hover:text-white focus:bg-red-500 focus:text-white">
                  <Link href="/api/auth/signout" className="flex cursor-pointer items-center">
                    <LogOut className="mr-2 size-4" />
                    Sign out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {!session?.user && (
            <Link href="/login">
              <Button size="sm">Login</Button>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="size-10 shrink-0 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      <div
        className={`overflow-hidden transition-all duration-200 lg:hidden ${
          mobileOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="border-t border-border bg-white px-4 py-4">
          <div className="flex flex-col gap-1">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-4 py-3 text-base font-medium text-muted-foreground transition-colors hover:bg-gray-100 hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
