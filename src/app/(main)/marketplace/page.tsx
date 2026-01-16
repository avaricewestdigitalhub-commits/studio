'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShoppingCart, Store } from 'lucide-react';
import { useCollection, useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function MarketplacePage() {
  const firestore = useFirestore();
  const productsRef = collection(firestore, 'products');
  const { data: products, isLoading } = useCollection<Product>(productsRef);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Marketplace</h1>
        <p className="text-muted-foreground">Essentials for your ride, from our community of vendors.</p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading && (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                 <Skeleton className="aspect-video w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 mt-1" />
              </CardContent>
               <CardFooter className="flex items-center justify-between">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-10 w-32" />
              </CardFooter>
            </Card>
          ))
        )}
        {products?.map((product) => (
          <Card key={product.id} className="flex flex-col">
            <CardHeader>
              <div className="relative aspect-video overflow-hidden rounded-md">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  data-ai-hint={product.imageHint}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-2">
              <CardTitle className="text-lg font-semibold">{product.name}</CardTitle>
              <Link href={`/vendor/${product.vendorId}`} className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <Store className="h-4 w-4" />
                  <span className="group-hover:underline">{product.vendorName}</span>
              </Link>
              <CardDescription className="text-sm pt-2">{product.description}</CardDescription>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <p className="text-xl font-bold text-primary">${product.price.toFixed(2)}</p>
              <Button>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            </CardFooter>
          </Card>
        ))}
         {!isLoading && products?.length === 0 && (
            <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No products available in the marketplace yet.</p>
            </div>
        )}
      </div>
    </div>
  );
}
