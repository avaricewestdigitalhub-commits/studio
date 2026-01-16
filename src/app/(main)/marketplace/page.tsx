'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useUser, updateDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, orderBy, getDoc, doc } from 'firebase/firestore';
import type { Product, Vendor, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/currency';

export default function MarketplacePage() {
  const firestore = useFirestore();
  const { user } = useUser();
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const productsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'products'), orderBy('name')) : null),
    [firestore]
  );

  const { data: products, isLoading: areProductsLoading } = useCollection<Product>(productsQuery);

  const handleAddToCart = async (product: Product) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Please log in',
        description: 'You need to be logged in to purchase products.',
      });
      return;
    }

    if (product.vendorId === user.uid) {
      toast({
        variant: 'destructive',
        title: 'Cannot Buy Own Product',
        description: 'You cannot purchase items from your own store.',
      });
      return;
    }

    setLoadingProductId(product.id);

    try {
      // 1. Get the vendor document
      const vendorRef = doc(firestore, 'vendors', product.vendorId);
      const vendorSnap = await getDoc(vendorRef);

      if (!vendorSnap.exists()) {
        throw new Error('Vendor not found');
      }

      const vendor = vendorSnap.data() as Vendor;

      // 2. Calculate earnings (90% for vendor)
      const vendorEarning = product.price * 0.90;
      const newTotalEarnings = (vendor.earnings || 0) + vendorEarning;

      // 3. Update vendor's earnings (non-blocking)
      updateDocumentNonBlocking(vendorRef, { 
        ...vendor, // Pass existing data to satisfy security rules
        earnings: newTotalEarnings 
      });

      // 4. Show success toast
      toast({
        title: 'Purchase Successful!',
        description: `${product.name} has been purchased. ${vendor.name} has been paid ${formatCurrency(vendorEarning, userProfile?.currency)}.`,
      });
    } catch (error) {
      console.error("Purchase failed:", error);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not complete your purchase. Please try again.',
      });
    } finally {
      setLoadingProductId(null);
    }
  };
  
  const isLoading = isProfileLoading || areProductsLoading;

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
                <div className="font-bold text-lg text-primary">
                  {formatCurrency(product.price, userProfile?.currency)}
                </div>
                <Button onClick={() => handleAddToCart(product)} disabled={loadingProductId === product.id}>
                  {loadingProductId === product.id ? <Loader2 className="animate-spin" /> : 'Add to Cart'}
                </Button>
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
