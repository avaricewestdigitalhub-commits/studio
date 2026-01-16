'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase, updateDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import type { Ride, UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, DollarSign, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { formatCurrency } from '@/lib/currency';

export default function AvailableRidesPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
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
  };

  const isLoadingPage = isUserLoading || areRidesLoading || isProfileLoading;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Available Rides</h1>
        <p className="text-muted-foreground">Find new ride requests to accept.</p>
      </header>
      
      {isLoadingPage && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
             <Card key={i}>
                <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-10 w-28" />
                </CardFooter>
             </Card>
          ))}
        </div>
      )}

      {!isLoadingPage && availableRides && availableRides.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {availableRides.map((ride) => (
            <Card key={ride.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MapPin className="text-primary h-5 w-5" />
                    <span>{ride.pickupLocation}</span>
                </CardTitle>
                 <CardDescription>to {ride.dropoffLocation}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm flex-1">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Requested {formatDistanceToNow(new Date(ride.requestTime), { addSuffix: true })}</span>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <div className="font-bold text-lg text-primary">
                    {formatCurrency(ride.fare, userProfile?.currency)}
                </div>
                <Button onClick={() => handleAcceptRide(ride.id)}>Accept Ride</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {!isLoadingPage && (!availableRides || availableRides.length === 0) && (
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
