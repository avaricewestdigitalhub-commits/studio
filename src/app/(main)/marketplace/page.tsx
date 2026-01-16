'use client';

import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MarketplacePage() {
  const firestore = useFirestore();

  const productsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'products'), orderBy('name')) : null),
    [firestore]
  );

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Marketplace</h1>
        <p className="text-muted-foreground">Browse products from all our vendors.</p>
      </header>
      
      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
                <CardHeader className="p-0">
                    <Skeleton className="h-48 w-full rounded-t-lg" />
                </CardHeader>
                <CardContent className="pt-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-10 w-24" />
                </CardFooter>
            </Card>
          ))}
        </div>
      )}
      
      {!isLoading && products && products.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
              <CardFooter className="flex justify-between items-center">
                <div className="flex items-center gap-1 font-bold text-lg text-primary">
                  <DollarSign className="h-5 w-5" />
                  <span>{product.price.toFixed(2)}</span>
                </div>
                <Button>Add to Cart</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : null}

      {!isLoading && (!products || products.length === 0) && (
         <Card>
          <CardContent className="text-center py-24 text-muted-foreground">
              <p className="text-lg mb-2">The marketplace is empty.</p>
              <p>Check back later to see products from our vendors!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
