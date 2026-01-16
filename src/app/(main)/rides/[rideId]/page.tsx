'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Ride, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, DollarSign, Clock, User as UserIcon, Car } from 'lucide-react';
import { Chat } from '@/components/rides/chat';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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
    () => (rideId ? doc(firestore, 'rides', rideId) : null),
    [rideId, firestore]
  );
  const { data: ride, isLoading: isRideLoading } = useDoc<Ride>(rideRef);

  const otherUserId = user?.uid === ride?.riderId ? ride?.driverId : ride?.riderId;

  const userProfileRef = useMemoFirebase(
    () => (otherUserId ? doc(firestore, 'users', otherUserId, 'userProfile', otherUserId) : null),
    [otherUserId, firestore]
  );
  const { data: otherUserProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  if (isRideLoading || isProfileLoading) {
    return <RideDetailSkeleton />;
  }

  if (!ride) {
    return <div>Ride not found.</div>;
  }
  
  const otherParticipantName = otherUserProfile ? `${otherUserProfile.firstName} ${otherUserProfile.lastName}` : 'User';
  const otherParticipantFallback = otherParticipantName.charAt(0).toUpperCase();

  return (
    <div className="space-y-6">
       <header>
        <h1 className="text-3xl font-bold font-headline">Ride Details</h1>
        <p className="text-muted-foreground">Status and chat for your ride.</p>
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
                         <div className="flex items-center gap-2 font-bold text-primary">
                            <DollarSign className="h-4 w-4" />
                            <span>${ride.fare.toFixed(2)}</span>
                        </div>
                    </CardContent>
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
            </div>
            <div className="md:col-span-2">
                <Chat rideId={ride.id} />
            </div>
        </div>
    </div>
  );
}
