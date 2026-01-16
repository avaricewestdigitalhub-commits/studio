'use client';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import type { Ride as RideType, UserProfile } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatCurrency } from '@/lib/currency';

export default function RidesPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const ridesQuery = useMemoFirebase(
    () => (user ? query(collection(firestore, 'rides'), where('riderId', '==', user.uid)) : null),
    [user, firestore]
  );

  const { data: rideHistory, isLoading: areRidesLoading } = useCollection<RideType>(ridesQuery);
  
  const isLoading = isProfileLoading || areRidesLoading;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">My Rides</h1>
        <p className="text-muted-foreground">A history of all your past and current rides.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Ride History</CardTitle>
          <CardDescription>Review your recent trips.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Trip Details</TableHead>
                <TableHead>Driver ID</TableHead>
                <TableHead className="text-right">Fare</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    <TableCell className="text-center"><Skeleton className="h-6 w-24 mx-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-9 w-20 ml-auto" /></TableCell>
                  </TableRow>
                ))
              )}
              {!isLoading && rideHistory && rideHistory.map((ride) => (
                <TableRow key={ride.id}>
                  <TableCell className="font-medium">
                    {ride.requestTime ? format(new Date(ride.requestTime), 'PP') : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{ride.pickupLocation}</div>
                    <div className="text-sm text-muted-foreground">to {ride.dropoffLocation}</div>
                  </TableCell>
                   <TableCell>
                     <div className="font-mono text-sm">{ride.driverId}</div>
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(ride.fare, userProfile?.currency)}</TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant="outline"
                      className={cn(
                        ride.status === 'completed' && 'border-green-500 text-green-500',
                        ride.status === 'cancelled' && 'border-red-500 text-red-500',
                        ride.status === 'in progress' && 'border-blue-500 text-blue-500',
                        ride.status === 'accepted' && 'border-blue-500 text-blue-500'
                      )}
                    >
                      {ride.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/rides/${ride.id}`}>View Ride</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && (!rideHistory || rideHistory.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    You have no ride history.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
