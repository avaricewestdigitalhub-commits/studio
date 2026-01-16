'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AgentEarnings } from '@/components/agent/agent-earnings';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { AddPropertyForm } from '@/components/agent/add-property-form';
import { AgentPropertyList } from '@/components/agent/agent-property-list';

export default function AgentPortalPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user && firestore ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const isLoading = isUserLoading || isProfileLoading;
  const isAgent = userProfile?.userType === 'agent';

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }
  
  if (!isAgent) {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold font-headline">Agent Portal</h1>
                <p className="text-muted-foreground">Manage your property listings and earnings.</p>
            </header>
            <Card className="text-center">
                <CardHeader>
                <CardTitle>Not an Agent</CardTitle>
                <CardDescription>It looks like you haven't registered as a property agent yet.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/become-agent">Become an Agent</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Agent Portal</h1>
        <p className="text-muted-foreground">Welcome back, {userProfile.firstName}!</p>
      </header>
      
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
            <AgentEarnings userProfile={userProfile} isLoading={isLoading} />
        </div>
        <div className="md:col-span-2">
            <AddPropertyForm agentId={userProfile.id} />
        </div>
      </div>
      <div>
        <AgentPropertyList agentId={userProfile.id} />
      </div>
    </div>
  );
}
