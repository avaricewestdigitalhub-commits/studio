'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useUser, useFirestore, updateDocumentNonBlocking, useDoc, useMemoFirebase } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Loader2, UserPlus } from 'lucide-react';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import Link from 'next/link';

export default function BecomeDriverPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  async function handleBecomeDriver() {
    if (!user || !firestore || !userProfileRef) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to become a driver.',
      });
      return;
    }

    setLoading(true);

    try {
      updateDocumentNonBlocking(userProfileRef, { userType: 'driver' });

      toast({
        title: 'Registration Complete!',
        description: "You're now registered as a driver. Let's add your first vehicle.",
      });

      router.push('/driver/vehicles');
    } catch (e) {
      console.error('Error becoming a driver:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not complete your registration. Please try again.',
      });
    } finally {
        setLoading(false);
    }
  }

  const isLoadingPage = isUserLoading || isProfileLoading;

  if (isLoadingPage) {
    return <div className="text-center p-8">Loading user data...</div>
  }

  if (userProfile?.userType !== 'rider') {
     return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold font-headline">Become a Driver</h1>
                <p className="text-muted-foreground">Register to start earning.</p>
            </header>
            <Card className="max-w-2xl mx-auto text-center">
                 <CardHeader>
                    <CardTitle>Registration Not Available</CardTitle>
                    <CardDescription>
                        Your current account type ({userProfile?.userType}) is not eligible to become a driver.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/dashboard">Back to Dashboard</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
     )
  }

  return (
    <div className="space-y-6">
       <header>
        <h1 className="text-3xl font-bold font-headline">Become a Driver</h1>
        <p className="text-muted-foreground">Register to start earning.</p>
      </header>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserPlus /> Confirm Registration</CardTitle>
            <CardDescription>
                By clicking the button below, you will be registered as a driver.
                You will then be prompted to add your vehicle and upload documents for verification.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">
                This action will change your user type from 'Rider' to 'Driver'.
            </p>
        </CardContent>
        <CardFooter>
            <Button onClick={handleBecomeDriver} disabled={loading} className="w-full">
            {loading ? <Loader2 className="animate-spin" /> : 'Confirm and Become a Driver'}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
