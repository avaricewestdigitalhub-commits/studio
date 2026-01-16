'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useUser, updateDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, orderBy, getDoc, doc } from 'firebase/firestore';
import type { Property, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, MapPin, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/currency';

export default function PropertiesPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [loadingPropertyId, setLoadingPropertyId] = useState<string | null>(null);

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const propertiesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'properties'), orderBy('title')) : null),
    [firestore]
  );

  const { data: properties, isLoading: arePropertiesLoading } = useCollection<Property>(propertiesQuery);

  const handlePurchase = async (property: Property) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Please log in',
        description: 'You need to be logged in to interact with properties.',
      });
      return;
    }
     if (property.agentId === user.uid) {
      toast({
        variant: 'destructive',
        title: 'Cannot Purchase Own Property',
        description: 'You cannot purchase a property you have listed.',
      });
      return;
    }

    setLoadingPropertyId(property.id);

    try {
      // 1. Get the agent's profile document
      const agentProfileRef = doc(firestore, 'users', property.agentId, 'userProfile', property.agentId);
      const agentSnap = await getDoc(agentProfileRef);

      if (!agentSnap.exists()) {
        throw new Error('Agent profile not found');
      }

      const agentProfile = agentSnap.data() as UserProfile;

      // 2. Calculate agent's commission (90% of price)
      const commission = property.price * 0.90;
      const newTotalEarnings = (agentProfile.earnings || 0) + commission;

      // 3. Update agent's earnings (non-blocking)
      updateDocumentNonBlocking(agentProfileRef, { 
        earnings: newTotalEarnings 
      });

      // 4. Show success toast
      toast({
        title: 'Purchase Successful!',
        description: `The agent has been notified and paid ${formatCurrency(commission, userProfile?.currency)}.`,
      });
    } catch (error) {
       console.error("Purchase failed:", error);
       toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not complete your purchase. Please try again.',
      });
    } finally {
        setLoadingPropertyId(null);
    }
  }

  const isLoading = isProfileLoading || arePropertiesLoading;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Properties</h1>
        <p className="text-muted-foreground">Browse houses for sale and for rent.</p>
      </header>
      
      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
                <CardHeader className="p-0">
                    <Skeleton className="h-48 w-full rounded-t-lg" />
                </CardHeader>
                <CardContent className="pt-4 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-10 w-28" />
                </CardFooter>
            </Card>
          ))}
        </div>
      )}
      
      {!isLoading && properties && properties.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {properties.map((property) => (
            <Card key={property.id} className="flex flex-col">
              <CardHeader className="p-0 relative h-48 w-full">
                <Image
                  src={property.imageUrl || 'https://placehold.co/600x400'}
                  alt={property.title}
                  fill
                  className="object-cover rounded-t-lg"
                />
                 <Badge className="absolute top-2 right-2">{property.status}</Badge>
              </CardHeader>
              <CardContent className="pt-4 flex-1 space-y-2">
                <CardTitle className="text-lg">{property.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4" />
                    {property.location}
                </CardDescription>
                <p className="text-sm text-muted-foreground pt-2">{property.description}</p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <div className="font-bold text-lg text-primary">
                  {formatCurrency(property.price, userProfile?.currency)}
                   {property.status === 'For Rent' && <span className="text-sm font-normal text-muted-foreground">/month</span>}
                </div>
                <Button onClick={() => handlePurchase(property)} disabled={loadingPropertyId === property.id}>
                    {loadingPropertyId === property.id ? <Loader2 className="animate-spin" /> : 'Purchase Property'}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : null}

      {!isLoading && (!properties || properties.length === 0) && (
         <Card>
          <CardContent className="text-center py-24 text-muted-foreground">
              <p className="text-lg mb-2">No properties listed right now.</p>
              <p>Check back later to find your next home!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
