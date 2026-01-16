'use client';

import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Property } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function PropertiesPage() {
  const firestore = useFirestore();

  const propertiesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'properties'), orderBy('title')) : null),
    [firestore]
  );

  const { data: properties, isLoading } = useCollection<Property>(propertiesQuery);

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
                <div className="flex items-center gap-1 font-bold text-lg text-primary">
                  <DollarSign className="h-5 w-5" />
                  <span>{property.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                   {property.status === 'For Rent' && <span className="text-sm font-normal text-muted-foreground">/month</span>}
                </div>
                <Button>Contact Agent</Button>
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
