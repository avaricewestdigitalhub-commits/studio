import React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/shared/logo';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { UserNav } from '@/components/shared/user-nav';
import { ThemeSwitcher } from '@/components/shared/theme-switcher';
import { LocationEnforcer } from '@/components/shared/location-enforcer';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
           <div className="md:hidden">
            <SidebarTrigger />
           </div>
           <div className="ml-auto flex items-center gap-2">
            <ThemeSwitcher />
            <UserNav />
           </div>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {children}
        </main>
        <LocationEnforcer />
      </SidebarInset>
    </SidebarProvider>
  );
}
