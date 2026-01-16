'use client';

import { useParams } from 'next/navigation';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, collectionGroup } from 'firebase/firestore';
import type { UserProfile, Vendor, Product, Vehicle, Rating } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase, Car, DollarSign, MapPin, Store, Star } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';


function UserPortalSkeleton() {
    return (
        <div className="space-y-6">
            <Card className="flex flex-col md:flex-row items-center gap-6 p-6">
                <Skeleton className="h-32 w-32 rounded-full" />
                <div className="space-y-2 text-center md:text-left">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-5 w-64" />
                    <Skeleton className="h-5 w-32" />
                </div>
            </Card>
            <Skeleton className="h-64 w-full" />
        </div>
    )
}

export default function UserPortalPage() {
  const params = useParams();
  const userId = params.userId as string;
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (userId && firestore ? doc(firestore, 'users', userId, 'userProfile', userId) : null),
    [userId, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const vendorQuery = useMemoFirebase(
    () => (userId && firestore ? query(collection(firestore, 'vendors'), where('ownerId', '==', userId)) : null),
    [userId, firestore]
  );
  const { data: vendors, isLoading: isVendorLoading } = useCollection<Vendor>(vendorQuery);
  const vendor = vendors?.[0];

  const productsQuery = useMemoFirebase(
    () => (vendor && firestore ? query(collection(firestore, 'products'), where('vendorId', '==', vendor.id)) : null),
    [vendor, firestore]
  );
  const { data: products, isLoading: areProductsLoading } = useCollection<Product>(productsQuery);

  const vehiclesQuery = useMemoFirebase(
    () => (userId && firestore ? collection(firestore, 'users', userId, 'vehicles') : null),
    [userId, firestore]
  );
  const { data: vehicles, isLoading: areVehiclesLoading } = useCollection<Vehicle>(vehiclesQuery);
  
  const ratingsQuery = useMemoFirebase(
    () => (userId && firestore ? query(collectionGroup(firestore, 'ratings'), where('rateeId', '==', userId)) : null),
    [userId, firestore]
    );
  const { data: ratings, isLoading: areRatingsLoading } = useCollection<Rating>(ratingsQuery);

  const isLoading = isProfileLoading || isVendorLoading || areProductsLoading || areVehiclesLoading || areRatingsLoading;

  const totalRatings = ratings?.length || 0;
    const averageRating = totalRatings > 0
        ? ratings.reduce((acc, r) => acc + r.ratingValue, 0) / totalRatings
        : 0;

  if (isLoading) {
      return <UserPortalSkeleton />;
  }

  if (!userProfile) {
    return (
        <div className="text-center py-12">
            <h1 className="text-2xl font-bold">User Not Found</h1>
            <p className="text-muted-foreground">The profile you are looking for does not exist.</p>
        </div>
    )
  }

  const name = `${userProfile.firstName} ${userProfile.lastName}`;
  const fallback = name.trim() ? name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="space-y-6">
       <Card>
        <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
            <Avatar className="h-32 w-32">
                <AvatarImage src={userProfile.profilePictureUrl || undefined} alt={name} />
                <AvatarFallback className="text-4xl">{fallback}</AvatarFallback>
            </Avatar>
            <div className="space-y-1 text-center md:text-left">
                <h1 className="text-3xl font-bold font-headline">{name}</h1>
                <p className="text-muted-foreground">{userProfile.email}</p>
                <div className="flex items-center justify-center md:justify-start gap-2 pt-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    <span className="font-semibold capitalize">{userProfile.userType}</span>
                    {userProfile.userType === 'driver' && userProfile.isVerified && (
                        <span className="text-xs font-bold text-green-600">(Verified)</span>
                    )}
                </div>
                 {totalRatings > 0 && (
                    <div className="flex items-center justify-center md:justify-start gap-2 pt-2">
                        <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`h-5 w-5 ${averageRating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                />
                            ))}
                        </div>
                        <span className="font-semibold text-muted-foreground">
                            {averageRating.toFixed(1)} ({totalRatings} {totalRatings === 1 ? 'rating' : 'ratings'})
                        </span>
                    </div>
                )}
            </div>
        </CardContent>
       </Card>

      {userProfile.userType === 'driver' && vehicles && vehicles.length > 0 && (
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Car /> Vehicle Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {vehicles.map(vehicle => (
                    <div key={vehicle.id} className="p-4 border rounded-lg">
                        <p className="font-bold text-lg">{vehicle.make} {vehicle.model}</p>
                        <p className="text-muted-foreground">{vehicle.year} - {vehicle.licensePlate}</p>
                        <p className="text-sm capitalize">{vehicle.vehicleType}</p>
                    </div>
                ))}
            </CardContent>
         </Card>
      )}

      {vendor && (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Store /> {vendor.name}'s Store</CardTitle>
                <CardDescription>{vendor.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <h3 className="text-xl font-semibold mb-4">Products for Sale</h3>
                {products && products.length > 0 ? (
                     <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {products.map((product) => (
                        <Card key={product.id} className="flex flex-col">
                            <CardHeader className="p-0 relative h-48 w-full">
                            <Image
                                src={product.imageUrl || 'https://placehold.co/600x400'}
                                alt={product.name}
                                fill
                                className="object-cover rounded-t-lg"
                            />
                            </CardHeader>
                            <CardContent className="pt-4 flex-1">
                            <CardTitle className="text-lg">{product.name}</CardTitle>
                            </CardContent>
                            <CardContent className="pt-2">
                               <p className="text-sm text-muted-foreground">{product.description}</p>
                            </CardContent>
                            <CardContent className="flex justify-between items-center">
                            <div className="flex items-center gap-1 font-bold text-lg text-primary">
                                <DollarSign className="h-5 w-5" />
                                <span>{product.price.toFixed(2)}</span>
                            </div>
                            <Button>Add to Cart</Button>
                            </CardContent>
                        </Card>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-8">This vendor has not added any products yet.</p>
                )}
            </CardContent>
        </Card>
      )}

        {totalRatings > 0 && ratings && (
            <Card>
                <CardHeader>
                    <CardTitle>Reviews</CardTitle>
                    <CardDescription>What others are saying.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {ratings.map(rating => (
                        <div key={rating.id} className="flex flex-col gap-2">
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`h-4 w-4 ${rating.ratingValue >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                        />
                                    ))}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {rating.ratingDate ? formatDistanceToNow(rating.ratingDate.toDate(), { addSuffix: true }) : ''}
                                </p>
                            </div>
                            {rating.reviewText && <p className="text-sm text-foreground bg-muted/50 p-3 rounded-md">{rating.reviewText}</p>}
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}
    </div>
  );
}
