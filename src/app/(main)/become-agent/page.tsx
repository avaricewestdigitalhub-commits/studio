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

export default function BecomeAgentPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  async function handleBecomeAgent() {
    if (!user || !firestore || !userProfileRef) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to become an agent.',
      });
      return;
    }

    setLoading(true);

    try {
      updateDocumentNonBlocking(userProfileRef, { userType: 'agent' });

      toast({
        title: 'Registration Submitted!',
        description: 'Your agent registration is complete. You can now access the agent portal.',
      });

      router.push('/agent');
    } catch (e) {
      console.error('Error becoming an agent:', e);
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
                <h1 className="text-3xl font-bold font-headline">Become an Agent</h1>
                <p className="text-muted-foreground">Register to list and manage properties.</p>
            </header>
            <Card className="max-w-2xl mx-auto text-center">
                 <CardHeader>
                    <CardTitle>Registration Not Available</CardTitle>
                    <CardDescription>
                        Your current account type ({userProfile?.userType}) is not eligible to become an agent.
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
        <h1 className="text-3xl font-bold font-headline">Become an Agent</h1>
        <p className="text-muted-foreground">Register to list and manage properties.</p>
      </header>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserPlus /> Confirm Registration</CardTitle>
            <CardDescription>
                By clicking the button below, you will be registered as a property agent.
                You will gain access to the Agent Portal where you can list properties for sale or rent.
                Please note that to post listings, your account must be sponsored by an administrator.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">
                This action will change your user type from 'Rider' to 'Agent'.
            </p>
        </CardContent>
        <CardFooter>
            <Button onClick={handleBecomeAgent} disabled={loading} className="w-full">
            {loading ? <Loader2 className="animate-spin" /> : 'Confirm and Become an Agent'}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
