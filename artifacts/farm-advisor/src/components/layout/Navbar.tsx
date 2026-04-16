import React from "react";
import { Link, useLocation } from "wouter";
import { Sprout, History } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center mx-auto px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Sprout className="h-5 w-5" />
          </div>
          <span className="font-serif font-bold text-lg tracking-tight hidden sm:inline-block">
            Smart Farming Advisor
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium ml-auto">
          <Link 
            href="/" 
            className={`transition-colors hover:text-foreground/80 ${location === "/" ? "text-foreground" : "text-foreground/60"}`}
          >
            Advisor
          </Link>
          <Link 
            href="/history" 
            className={`flex items-center gap-1 transition-colors hover:text-foreground/80 ${location === "/history" ? "text-foreground" : "text-foreground/60"}`}
          >
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
