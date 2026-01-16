
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, List, TrendingUp, User, Cog, Car, Store, Briefcase, Star, Building2, UserPlus, Shield, MessageSquare } from 'lucide-react';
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
  { href: '/marketplace', label: 'Marketplace', icon: Store },
  { href: '/properties', label: 'Properties', icon: Building2 },
  { href: '/sponsored', label: 'Sponsored', icon: Star },
];

const bottomLinks = [
  { href: '/contact-admin', label: 'Contact Admin', icon: MessageSquare },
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

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <SidebarMenu>
          {isProfileLoading && <SidebarMenuSkeleton showIcon />}
           {!isProfileLoading && userProfile?.isAdmin && (
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/admin'}
                tooltip="Admin Portal"
              >
                <Link href="/admin">
                  <Shield />
                  <span>Admin Portal</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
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
           {!isProfileLoading && userProfile?.userType === 'rider' && (
             <>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/become-driver'}
                  tooltip="Sign up as a Driver"
                >
                  <Link href="/become-driver">
                    <Car />
                    <span>Sign up as a Driver</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/become-agent'}
                  tooltip="Become an Agent"
                >
                  <Link href="/become-agent">
                    <UserPlus />
                    <span>Become an Agent</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
           )}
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
    