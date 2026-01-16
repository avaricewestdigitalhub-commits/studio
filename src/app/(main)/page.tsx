'use client';

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { List, ShoppingBag, Store, Briefcase } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { RideBooking } from '@/components/dashboard/ride-booking';


export default function DashboardPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const userProfileRef = useMemoFirebase(
        () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
        [user, firestore]
    );

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

    const isLoading = isUserLoading || isProfileLoading;
    const isVendor = userProfile?.userType === 'vendor';

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
                <p className="text-muted-foreground">Welcome back! Here's a quick overview of your app.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <RideBooking />
                </div>
                <div className="space-y-6">
                    {isLoading ? (
                         <div className="space-y-6">
                            <Card><Skeleton className="h-28 w-full" /></Card>
                            <Card><Skeleton className="h-28 w-full" /></Card>
                            <Card><Skeleton className="h-28 w-full" /></Card>
                        </div>
                    ) : (
                        <>
                            <Link href="/rides" passHref>
                                <Card className="hover:bg-muted/50 transition-colors">
                                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                                        <List className="h-8 w-8 text-primary" />
                                        <div>
                                            <CardTitle>My Rides</CardTitle>
                                            <CardDescription>View your ride history.</CardDescription>
                                        </div>
                                    </CardHeader>
                                </Card>
                            </Link>
                            <Link href="/marketplace" passHref>
                                <Card className="hover:bg-muted/50 transition-colors">
                                     <CardHeader className="flex-row items-center gap-4 space-y-0">
                                        <ShoppingBag className="h-8 w-8 text-primary" />
                                        <div>
                                            <CardTitle>Marketplace</CardTitle>
                                            <CardDescription>Browse products.</CardDescription>
                                        </div>
                                    </CardHeader>
                                </Card>
                            </Link>
                            {user && (
                                isVendor ? (
                                    <Link href={`/vendor/${user.uid}`} passHref>
                                        <Card className="hover:bg-muted/50 transition-colors">
                                             <CardHeader className="flex-row items-center gap-4 space-y-0">
                                                <Store className="h-8 w-8 text-primary" />
                                                <div>
                                                    <CardTitle>My Store</CardTitle>
                                                    <CardDescription>Manage your vendor profile.</CardDescription>
                                                </div>
                                            </CardHeader>
                                        </Card>
                                    </Link>
                                ) : (
                                    <Link href="/become-vendor" passHref>
                                        <Card className="hover:bg-muted/50 transition-colors">
                                            <CardHeader className="flex-row items-center gap-4 space-y-0">
                                                <Briefcase className="h-8 w-8 text-primary" />
                                                <div>
                                                    <CardTitle>Become a Vendor</CardTitle>
                                                    <CardDescription>Start selling your products.</CardDescription>
                                                </div>
                                            </CardHeader>
                                        </Card>
                                    </Link>
                                )
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
