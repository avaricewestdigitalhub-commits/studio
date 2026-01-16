'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, List, ShoppingBag, SteeringWheel, User, Cog } from 'lucide-react';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';

const links = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/rides', label: 'My Rides', icon: List },
  { href: '/driver', label: 'Driver Mode', icon: SteeringWheel },
  { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
];

const bottomLinks = [
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Cog },
]

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href}
                tooltip={link.label}
              >
                <Link href={link.href}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </div>
      <div className="mb-4">
        <SidebarMenu>
          {bottomLinks.map((link) => (
             <SidebarMenuItem key={link.href}>
             <SidebarMenuButton
               asChild
               isActive={pathname === link.href}
               tooltip={link.label}
             >
               <Link href={link.href}>
                 <link.icon />
                 <span>{link.label}</span>
               </Link>
             </SidebarMenuButton>
           </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </div>
    </div>
  );
}
