'use client';

import { useEffect, useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, updateDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import type { Ride, UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, DollarSign, Clock, Wand2, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { formatCurrency } from '@/lib/currency';
import { findBestRide, FindBestRideOutput } from '@/ai/flows/find-best-ride';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


function RecommendedRideSkeleton() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Skeleton className="h-6 w-6" />
                    <Skeleton className="h-6 w-1/2" />
                </CardTitle>
                <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/5" />
            </CardContent>
            <CardFooter className="flex justify-between items-center">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-10 w-28" />
            </CardFooter>
        </Card>
    )
}

export default function AvailableRidesPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const [recommendation, setRecommendation] = useState<FindBestRideOutput | null>(null);
  const [isRecommendationLoading, setIsRecommendationLoading] = useState(false);
  
  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const availableRidesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'rides'), where('status', '==', 'requested')) : null),
    [firestore]
  );

  const { data: availableRides, isLoading: areRidesLoading } = useCollection<Ride>(availableRidesQuery);

  useEffect(() => {
    if (!areRidesLoading && availableRides && userProfile?.currentLocation) {
        setIsRecommendationLoading(true);
        setRecommendation(null);
        findBestRide({
            driverLocation: userProfile.currentLocation,
            availableRides: availableRides,
        }).then(result => {
            setRecommendation(result);
        }).catch(err => {
            console.error(err);
            toast({
                variant: 'destructive',
                title: 'Could not get recommendation',
                description: 'The AI dispatch system failed to find a ride. Please try again later.'
            })
        }).finally(() => {
            setIsRecommendationLoading(false);
        })
    }
  }, [availableRides, areRidesLoading, userProfile]);

  const handleAcceptRide = (rideId: string) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'You must be logged in.' });
      return;
    }
    
    // In a real app, you'd have a way for the driver to select their vehicle.
    // For now, we'll just use a placeholder since vehicle registration is not yet implemented.
    const vehicleId = 'placeholder-vehicle-id';

    const rideRef = doc(firestore, 'rides', rideId);
    updateDocumentNonBlocking(rideRef, {
      driverId: user.uid,
      vehicleId: vehicleId,
      status: 'accepted',
    });

    toast({
      title: 'Ride Accepted!',
      description: 'The rider has been notified.',
    });
    // Reset recommendation after accepting
    setRecommendation(null);
  };

  const isLoadingPage = isUserLoading || isProfileLoading;
  const bestRide = recommendation?.bestRide;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Intelligent Dispatch</h1>
        <p className="text-muted-foreground">Our AI has found the best ride for you based on your current location.</p>
      </header>

      {isLoadingPage ? (
        <RecommendedRideSkeleton />
      ) : isRecommendationLoading ? (
         <Card className="text-center">
            <CardContent className="py-12 text-muted-foreground flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-lg">Our AI is finding the best ride for you...</p>
            </CardContent>
        </Card>
      ) : bestRide ? (
        <div className="space-y-4">
            <Card key={bestRide.id} className="flex flex-col border-primary border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MapPin className="text-primary h-5 w-5" />
                    <span>{bestRide.pickupLocation}</span>
                </CardTitle>
                 <CardDescription>to {bestRide.dropoffLocation}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm flex-1">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Requested {formatDistanceToNow(new Date(bestRide.requestTime), { addSuffix: true })}</span>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <div className="font-bold text-lg text-primary">
                    {formatCurrency(bestRide.fare, userProfile?.currency)}
                </div>
                <Button onClick={() => handleAcceptRide(bestRide.id)}>Accept Ride</Button>
              </CardFooter>
            </Card>
             {recommendation?.reasoning && (
                <Alert className="border-accent">
                    <Wand2 className="h-4 w-4" />
                    <AlertTitle className="text-accent">AI Dispatch Reasoning</AlertTitle>
                    <AlertDescription>{recommendation.reasoning}</AlertDescription>
                </Alert>
            )}
        </div>
      ) : (
         <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
              <p className="text-lg mb-2">No available rides right now.</p>
              <p>Check back soon!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
