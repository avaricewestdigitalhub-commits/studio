'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, List, ShoppingBag, TrendingUp, User, Cog, Briefcase, Store } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Skeleton } from '../ui/skeleton';

const links = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/rides', label: 'My Rides', icon: List },
  { href: '/driver', label: 'Driver Mode', icon: TrendingUp },
  { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
];

const bottomLinks = [
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Cog },
]

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const isVendor = userProfile?.userType === 'vendor';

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
           {isProfileLoading && <Skeleton className="h-8 w-full" />}
           {!isProfileLoading && user && (
            isVendor ? (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === `/vendor/${user.uid}`}
                  tooltip="My Store"
                >
                  <Link href={`/vendor/${user.uid}`}>
                    <Store />
                    <span>My Store</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/become-vendor'}
                  tooltip="Become a Vendor"
                >
                  <Link href="/become-vendor">
                    <Briefcase />
                    <span>Become a Vendor</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
           )}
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
