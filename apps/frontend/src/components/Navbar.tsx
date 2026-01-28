import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search, Menu, User } from "lucide-react";

export function Navbar() {
    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/10 bg-primary text-primary-foreground shadow-sm">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded bg-white text-primary font-bold text-xl">
                                F
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white">FlashGrids</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/90">
                        <Link href="/dashboard" className="hover:text-white transition-colors">
                            Home
                        </Link>
                        <Link href="/dashboard/stimulation" className="hover:text-white transition-colors">
                            Stress Test
                        </Link>
                        <Link href="#" className="hover:text-white transition-colors">
                            Events
                        </Link>
                        <Link href="#" className="hover:text-white transition-colors">
                            About
                        </Link>
                        <Link href="#" className="hover:text-white transition-colors">
                            Contact
                        </Link>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-white/60" />
                            <input
                                type="search"
                                placeholder="Search events..."
                                className="h-9 w-64 rounded-md border border-white/20 bg-white/10 pl-9 pr-4 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                            />
                        </div>
                        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white">
                            <User className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/10 hover:text-white">
                            <Menu className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
