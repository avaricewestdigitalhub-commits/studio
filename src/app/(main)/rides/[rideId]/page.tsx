'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase, useUser, updateDocumentNonBlocking, useCollection, addDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp, collection, query, where } from 'firebase/firestore';
import type { Ride, UserProfile, Rating } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, DollarSign, Clock, User as UserIcon, CheckCircle, PlayCircle, Siren } from 'lucide-react';
import { Chat } from '@/components/rides/chat';
import { format, formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/currency';
import { RatingForm } from '@/components/rides/rating-form';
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
} from "@/components/ui/alert-dialog";

function RideDetailSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-3/4" />
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Chat</CardTitle>
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-64 w-full" />
                </CardContent>
                <CardFooter>
                    <Skeleton className="h-10 w-full" />
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}


export default function RideDetailPage() {
  const params = useParams();
  const rideId = params.rideId as string;
  const firestore = useFirestore();
  const { user } = useUser();

  const rideRef = useMemoFirebase(
    () => (firestore && rideId ? doc(firestore, 'rides', rideId) : null),
    [rideId, firestore]
  );
  const { data: ride, isLoading: isRideLoading } = useDoc<Ride>(rideRef);
  
  const currentUserProfileRef = useMemoFirebase(
    () => (firestore && user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: currentUserProfile, isLoading: isCurrentUserProfileLoading } = useDoc<UserProfile>(currentUserProfileRef);

  const otherUserId = user?.uid === ride?.riderId ? ride?.driverId : ride?.riderId;

  const driverProfileRef = useMemoFirebase(
    () => (firestore && ride?.driverId ? doc(firestore, 'users', ride.driverId, 'userProfile', ride.driverId) : null),
    [ride?.driverId, firestore]
  );
  const { data: driverProfile } = useDoc<UserProfile>(driverProfileRef);
  
  const otherUserProfileRef = useMemoFirebase(
    () => (firestore && otherUserId ? doc(firestore, 'users', otherUserId, 'userProfile', otherUserId) : null),
    [otherUserId, firestore]
  );
  const { data: otherUserProfile, isLoading: isOtherUserProfileLoading } = useDoc<UserProfile>(otherUserProfileRef);

  const ratingsQuery = useMemoFirebase(
    () => (firestore && rideId ? collection(firestore, 'rides', rideId, 'ratings') : null),
    [firestore, rideId]
  );
  const { data: ratings, isLoading: areRatingsLoading } = useCollection<Rating>(ratingsQuery);

  const isDriverView = user?.uid === ride?.driverId;

  const handleStartRide = () => {
    if (!rideRef) return;
    updateDocumentNonBlocking(rideRef, { 
        status: 'in progress',
        startTime: new Date().toISOString()
    });
    toast({ title: 'Ride Started!', description: 'You are now on your way.'});
  };

  const handleCompleteRide = () => {
     if (!rideRef || !ride || !driverProfileRef || !driverProfile) return;

     // 1. Mark ride as completed
     updateDocumentNonBlocking(rideRef, { 
        status: 'completed',
        endTime: new Date().toISOString(),
        payoutStatus: 'completed' 
    });

     // 2. Calculate earnings (90% of fare)
     const earnings = ride.fare * 0.90;
     const currentEarnings = driverProfile.earnings || 0;

     // 3. Update driver's earnings
     updateDocumentNonBlocking(driverProfileRef, {
        earnings: currentEarnings + earnings
     });

     toast({
        title: 'Ride Completed!',
        description: `Driver has been paid ${formatCurrency(earnings, currentUserProfile?.currency)}.`,
     });
  };

  const handleSos = () => {
    if (!user || !firestore || !rideId || !currentUserProfile) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not trigger SOS.' });
        return;
    }

    const alertsCollection = collection(firestore, 'safetyAlerts');
    const alertData = {
        rideId,
        triggeringUserId: user.uid,
        timestamp: serverTimestamp(),
        location: currentUserProfile.currentLocation || 'Unknown',
    };

    addDocumentNonBlocking(alertsCollection, alertData);

    toast({
        title: 'SOS Triggered',
        description: 'An alert has been sent. If you are in immediate danger, please contact emergency services.',
    });
  };

  const isLoading = isRideLoading || isCurrentUserProfileLoading || isOtherUserProfileLoading || areRatingsLoading;

  if (isLoading) {
    return <RideDetailSkeleton />;
  }

  if (!ride) {
    return <div>Ride not found.</div>;
  }
  
  const otherParticipantName = otherUserProfile ? `${otherUserProfile.firstName} ${otherUserProfile.lastName}` : 'User';
  const otherParticipantFallback = otherParticipantName.charAt(0).toUpperCase();
  const canStartRide = isDriverView && ride.status === 'accepted';
  const canCompleteRide = isDriverView && ride.status === 'in progress';
  const isRideActive = ride.status === 'accepted' || ride.status === 'in progress';
  
  const hasUserRated = user && ratings?.some(r => r.raterId === user.uid);
  const showRatingForm = ride.status === 'completed' && !hasUserRated && otherUserId;


  return (
    <div className="space-y-6">
       <header className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold font-headline">Ride Details</h1>
            <p className="text-muted-foreground">Status and chat for your ride.</p>
        </div>
        <Badge
            variant="outline"
            className={cn(
            'text-base mt-2',
            ride.status === 'completed' && 'border-green-500 text-green-500',
            ride.status === 'cancelled' && 'border-red-500 text-red-500',
            (ride.status === 'in progress' || ride.status === 'accepted') && 'border-blue-500 text-blue-500',
            ride.status === 'requested' && 'border-amber-500 text-amber-500'
            )}
        >
            {ride.status}
        </Badge>
      </header>
        <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="text-primary h-5 w-5" />
                            <span>{ride.pickupLocation}</span>
                        </CardTitle>
                        <CardDescription>to {ride.dropoffLocation}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>Requested {format(new Date(ride.requestTime), 'PPp')}</span>
                        </div>
                        {ride.startTime && (
                             <div className="flex items-center gap-2 text-muted-foreground">
                                <PlayCircle className="h-4 w-4" />
                                <span>Started {formatDistanceToNow(new Date(ride.startTime), { addSuffix: true })}</span>
                            </div>
                        )}
                         {ride.endTime && (
                             <div className="flex items-center gap-2 text-muted-foreground">
                                <CheckCircle className="h-4 w-4" />
                                <span>Completed {formatDistanceToNow(new Date(ride.endTime), { addSuffix: true })}</span>
                            </div>
                        )}
                         <div className="font-bold text-primary pt-2">
                            {formatCurrency(ride.fare, currentUserProfile?.currency)}
                        </div>
                    </CardContent>
                    {(canStartRide || canCompleteRide) && (
                        <CardFooter>
                            {canStartRide && (
                                <Button className="w-full" onClick={handleStartRide}>
                                    <PlayCircle className="mr-2 h-4 w-4" /> Start Ride
                                </Button>
                            )}
                             {canCompleteRide && (
                                <Button className="w-full" onClick={handleCompleteRide}>
                                    <CheckCircle className="mr-2 h-4 w-4" /> Complete Ride
                                </Button>
                             )}
                        </CardFooter>
                    )}
                </Card>
                 {otherUserProfile && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Your {user?.uid === ride.riderId ? 'Driver' : 'Rider'}</CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center gap-4">
                             <Avatar>
                                <AvatarImage src={otherUserProfile.profilePictureUrl || undefined} alt={otherParticipantName} />
                                <AvatarFallback>{otherParticipantFallback}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{otherParticipantName}</p>
                                <p className="text-sm text-muted-foreground">{otherUserProfile.email}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}
                 {showRatingForm && user && otherUserId &&(
                    <RatingForm rideId={rideId} raterId={user.uid} rateeId={otherUserId} />
                )}
                 {isRideActive && (
                    <Card className="border-destructive">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-destructive">
                                <Siren /> Emergency SOS
                            </CardTitle>
                            <CardDescription>
                                Use only in a real emergency. This will create an alert for admins and log your current location.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" className="w-full">
                                        Trigger SOS
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This will send an emergency alert to the administrators with your ride details and current location.
                                            <br/><br/>
                                            <strong className="text-foreground">If you are in immediate danger, please contact your local emergency services immediately.</strong>
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                            className={cn(buttonVariants({ variant: "destructive" }))}
                                            onClick={handleSos}
                                        >
                                            Yes, Send Alert
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </CardContent>
                    </Card>
                )}
            </div>
            <div className="md:col-span-2">
                <Chat rideId={ride.id} />
            </div>
        </div>
    </div>
  );
}
