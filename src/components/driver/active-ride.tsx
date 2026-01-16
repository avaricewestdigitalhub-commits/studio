'use client';

import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import type { Ride, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MapPin, CheckCircle, PlayCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/currency';
import Link from 'next/link';

function ActiveRideSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-40" />
                    </div>
                 </div>
                 <Skeleton className="h-5 w-full" />
                 <Skeleton className="h-5 w-4/5" />
            </CardContent>
            <CardFooter>
                 <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    )
}


export function ActiveRide() {
  const { user } = useUser();
  const firestore = useFirestore();

  const driverProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: driverProfile, isLoading: isDriverProfileLoading } = useDoc<UserProfile>(driverProfileRef);

  const activeRidesQuery = useMemoFirebase(
    () => (user && firestore ? query(
        collection(firestore, 'rides'), 
        where('driverId', '==', user.uid), 
        where('status', 'in', ['accepted', 'in progress'])
    ) : null),
    [user, firestore]
  );

  const { data: activeRides, isLoading: areRidesLoading } = useCollection<Ride>(activeRidesQuery);

  const activeRide = activeRides?.[0];

  const riderProfileRef = useMemoFirebase(
    () => (activeRide?.riderId && firestore ? doc(firestore, 'users', activeRide.riderId, 'userProfile', activeRide.riderId) : null),
    [activeRide?.riderId, firestore]
  );
  const { data: riderProfile, isLoading: isRiderProfileLoading } = useDoc<UserProfile>(riderProfileRef);

  const handleStartRide = () => {
    if (!activeRide || !firestore) return;
    const rideRef = doc(firestore, 'rides', activeRide.id);
    updateDocumentNonBlocking(rideRef, { 
        status: 'in progress',
        startTime: new Date().toISOString()
    });
    toast({ title: 'Ride Started!', description: 'You are now on your way.'});
  };

  const handleCompleteRide = async () => {
     if (!activeRide || !driverProfileRef || !driverProfile || !firestore) return;

     const rideRef = doc(firestore, 'rides', activeRide.id);

     const earnings = activeRide.fare * 0.90;
     const currentEarnings = driverProfile.earnings || 0;
     
     updateDocumentNonBlocking(driverProfileRef, {
        earnings: currentEarnings + earnings
     });
     
     updateDocumentNonBlocking(rideRef, { 
        status: 'completed',
        endTime: new Date().toISOString(),
        payoutStatus: 'completed' 
    });

     toast({
        title: 'Ride Completed!',
        description: `You have been paid ${formatCurrency(earnings, driverProfile?.currency)}.`,
     });
  };

  const isLoading = isDriverProfileLoading || areRidesLoading || isRiderProfileLoading;
  
  if (isLoading) {
      return <ActiveRideSkeleton />;
  }

  if (!activeRide) {
      return (
          <Card>
              <CardHeader>
                <CardTitle>No Active Ride</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">You don't have any accepted rides right now. Check the available rides to find one.</p>
              </CardContent>
          </Card>
      );
  }

  const riderName = riderProfile ? `${riderProfile.firstName} ${riderProfile.lastName}` : 'Rider';
  const riderFallback = riderName.charAt(0).toUpperCase();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Ride</CardTitle>
        <CardDescription>Your current assignment. Please proceed to the pickup location.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {riderProfile && (
             <div className="flex items-center gap-4 rounded-md border p-4">
                <Avatar className="h-12 w-12">
                    <AvatarImage src={riderProfile.profilePictureUrl || undefined} alt={riderName} />
                    <AvatarFallback>{riderFallback}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-bold">{riderName}</p>
                    <p className="text-sm text-muted-foreground">Your Rider</p>
                </div>
            </div>
        )}
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                    <p className="text-sm text-muted-foreground">Pickup</p>
                    <p className="font-medium">{activeRide.pickupLocation}</p>
                </div>
            </div>
             <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-destructive" />
                <div>
                    <p className="text-sm text-muted-foreground">Dropoff</p>
                    <p className="font-medium">{activeRide.dropoffLocation}</p>
                </div>
            </div>
        </div>
        <div className="font-bold text-xl">
            Fare: {formatCurrency(activeRide.fare, driverProfile?.currency)}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-2">
        {activeRide.status === 'accepted' && (
            <Button className="w-full" onClick={handleStartRide}>
                <PlayCircle className="mr-2" /> Start Ride
            </Button>
        )}
         {activeRide.status === 'in progress' && (
            <Button className="w-full" onClick={handleCompleteRide}>
                <CheckCircle className="mr-2" /> Complete Ride
            </Button>
        )}
        <Button asChild variant="outline" className="w-full">
            <Link href={`/rides/${activeRide.id}`}>
                View Details & Chat
            </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
