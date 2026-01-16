'use client';

import { useMemo } from 'react';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, Send } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { formatCurrency } from '@/lib/currency';

interface AgentEarningsProps {
    userProfile: UserProfile | null;
    isLoading: boolean;
}

export function AgentEarnings({ userProfile, isLoading }: AgentEarningsProps) {
  const firestore = useFirestore();
  
  const agentProfileRef = useMemo(() => {
      if (!userProfile || !firestore) return null;
      return doc(firestore, 'users', userProfile.id, 'userProfile', userProfile.id)
  }, [userProfile, firestore]);

  const handleWithdraw = () => {
    if (!agentProfileRef) return;
    updateDocumentNonBlocking(agentProfileRef, { earnings: 0 });
    toast({
      title: 'Withdrawal Initiated',
      description: 'Your earnings are on their way to your M-Pesa account.',
    });
  };
  
  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-12 w-1/2 mb-4" />
                <Skeleton className="h-4 w-full" />
            </CardContent>
            <CardFooter>
                <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    )
  }

  const earnings = userProfile?.earnings ?? 0;
  const hasEarnings = earnings > 0;

  return (
    <Card>
        <CardHeader>
            <CardTitle>My Earnings</CardTitle>
            <CardDescription>Your current available balance.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-4xl font-bold text-primary">
                {formatCurrency(earnings, userProfile?.currency)}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
                This is the total amount you can withdraw.
            </p>
        </CardContent>
        <CardFooter>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button className="w-full" disabled={!hasEarnings}>
                        <Send className="mr-2 h-4 w-4" />
                        Withdraw to M-Pesa
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Withdrawal</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will transfer your entire balance of {formatCurrency(earnings, userProfile?.currency)} to your registered M-Pesa account. This action cannot be undone.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleWithdraw}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </CardFooter>
    </Card>
  );
}
