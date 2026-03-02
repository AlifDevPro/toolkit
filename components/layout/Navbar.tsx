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
import { User, Settings, LogOut, Shield } from "lucide-react";

export default function Navbar({
  session,
}: {
  session: Session | null;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-4 md:px-8">
        <Link href="/" className="font-heading text-xl font-semibold">
          CoverPage
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/assignment"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Assignment
          </Link>
          <Link
            href="/lab-report"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Lab Report
          </Link>
          <Link
            href="/final-lab-report"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Final Lab Report
          </Link>
          <Link
            href="/pdf-tools"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            PDF Tools
          </Link>
          <Link
            href="/about"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            About
          </Link>
          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative size-10 rounded-full">
                  <Avatar className="size-10">
                    <AvatarImage src={session.user.image ?? undefined} alt={session.user.name ?? ""} />
                    <AvatarFallback className="text-white" style={{ backgroundColor: '#4f39f6' }}>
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
      </nav>
    </header>
  );
}
