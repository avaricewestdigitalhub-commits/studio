'use client';

import { RideBooking } from '@/components/dashboard/ride-booking';
import { MapPlaceholder } from '@/components/dashboard/map-placeholder';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { List, TrendingUp, Store, Briefcase, UserPlus, MessageSquare, Building2, Star, User } from 'lucide-react';
import Link from 'next/link';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { useState, useEffect } from 'react';
import { ThemeSelectionDialog } from '@/components/dashboard/theme-selection-dialog';

export default function DashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const [showThemeDialog, setShowThemeDialog] = useState(false);

    const userProfileRef = useMemoFirebase(
        () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
        [user, firestore]
    );

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

    // This effect runs once on the client to decide if the theme dialog should be shown.
    // It's much faster because it only checks localStorage.
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (!savedTheme) {
            setShowThemeDialog(true);
        }
    }, []); // Empty dependency array means it runs only on mount.

    const applyTheme = (theme: string) => {
        document.documentElement.classList.remove('dark', 'blue', 'gold');
        if (theme !== 'light') {
            document.documentElement.classList.add(theme);
        }
        localStorage.setItem('theme', theme);
    };
    
    // This effect handles syncing the theme from Firestore to local storage
    // after the user profile has loaded. It's a fallback and sync mechanism.
    useEffect(() => {
        if (userProfile?.theme) {
            const localTheme = localStorage.getItem('theme');
            if (localTheme !== userProfile.theme) {
                applyTheme(userProfile.theme);
            }
        }
    }, [userProfile]);


    const welcomeMessage = isProfileLoading || !userProfile 
        ? 'Book a ride and see available drivers.' 
        : `Welcome, ${userProfile.firstName}! Book a ride and see available drivers.`;

    return (
        <div className="flex flex-col h-full">
            <ThemeSelectionDialog open={showThemeDialog} onOpenChange={setShowThemeDialog} />
            <header className="pb-6">
                <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
                <p className="text-muted-foreground">{welcomeMessage}</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1">
                <div className="lg:col-span-2">
                     <RideBooking />
                </div>
                <div className="lg:col-span-3 h-full min-h-[500px]">
                    <MapPlaceholder />
                </div>
            </div>
            
             <div className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Navigate to key areas of the app.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                         <Link href="/rides" passHref>
                            <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <List className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">My Rides</h3>
                                <p className="text-sm text-muted-foreground">View your past and current rides.</p>
                            </Card>
                        </Link>
                         <Link href="/driver" passHref>
                             <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <TrendingUp className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Driver Mode</h3>
                                <p className="text-sm text-muted-foreground">Manage rides and earnings.</p>
                            </Card>
                        </Link>
                        <Link href="/marketplace" passHref>
                             <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <Store className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Marketplace</h3>
                                <p className="text-sm text-muted-foreground">Browse products from vendors.</p>
                            </Card>
                        </Link>
                         <Link href="/properties" passHref>
                             <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <Building2 className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Properties</h3>
                                <p className="text-sm text-muted-foreground">Browse available properties.</p>
                            </Card>
                        </Link>
                         <Link href="/vendor" passHref>
                             <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <Briefcase className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Vendor Portal</h3>
                                <p className="text-sm text-muted-foreground">Manage your store and products.</p>
                            </Card>
                        </Link>
                        <Link href="/agent" passHref>
                             <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <UserPlus className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Agent Portal</h3>
                                <p className="text-sm text-muted-foreground">Manage your property listings.</p>
                            </Card>
                        </Link>
                        <Link href="/sponsored" passHref>
                            <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <Star className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Sponsored Portals</h3>
                                <p className="text-sm text-muted-foreground">View featured members.</p>
                            </Card>
                        </Link>
                         <Link href="/profile" passHref>
                            <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <User className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">My Profile</h3>
                                <p className="text-sm text-muted-foreground">View and edit your profile.</p>
                            </Card>
                        </Link>
                        <Link href="/contact-admin" passHref>
                            <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center items-center p-6 text-center">
                                <MessageSquare className="h-12 w-12 text-primary mb-4" />
                                <h3 className="text-lg font-semibold">Contact Admin</h3>
                                <p className="text-sm text-muted-foreground">Get help or send feedback.</p>
                            </Card>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
    