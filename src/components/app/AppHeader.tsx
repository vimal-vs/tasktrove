"use client";

import { useState } from "react";
import { HamburgerMenuIcon, MagnifyingGlassIcon, PlusIcon } from "@radix-ui/react-icons";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import ThemeSwitcher from "../ThemeSwitcher";
import SoundToggle from "./SoundToggle";
import UserMenu from "./UserMenu";
import NavLinks from "./NavLinks";
import Logo from "./Logo";
import { useApp } from "./AppProvider";

export default function AppHeader({
    user,
    overdue,
}: {
    user: { name: string | null; email: string; image: string | null };
    overdue: number;
}) {
    const { openNewTask, openCommand } = useApp();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-neutral-200/80 bg-[#f6f6f8]/80 px-4 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-[#131318]/80 md:px-6">
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
                <HamburgerMenuIcon className="h-5 w-5" />
            </Button>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetContent side="left" className="w-64">
                    <SheetTitle className="mb-6"><Logo href="/dashboard" /></SheetTitle>
                    <NavLinks onNavigate={() => setMobileOpen(false)} counts={{ overdue }} />
                </SheetContent>
            </Sheet>
            <Logo href="/dashboard" className="md:hidden" />

            <button
                onClick={openCommand}
                className="ml-auto hidden h-9 w-64 items-center gap-2 rounded-md border border-neutral-200 px-3 text-sm text-neutral-500 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900 sm:flex md:ml-0"
            >
                <MagnifyingGlassIcon className="h-4 w-4" />
                Search or jump to…
                <kbd className="ml-auto rounded border border-neutral-200 px-1.5 text-[10px] dark:border-neutral-700">Ctrl K</kbd>
            </button>

            <div className="ml-auto flex items-center gap-1">
                <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Search" onClick={openCommand}>
                    <MagnifyingGlassIcon className="h-4 w-4" />
                </Button>
                <Button size="sm" onClick={() => openNewTask()} className="gap-1">
                    <PlusIcon className="h-4 w-4" />
                    <span className="hidden sm:inline">New task</span>
                </Button>
                <SoundToggle />
                <ThemeSwitcher />
                <UserMenu {...user} />
            </div>
        </header>
    );
}
