'use client';
import { useParams } from 'next/navigation';
import { doc, collection, query, where } from 'firebase/firestore';
import { useDoc, useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import type { Vendor, Product } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, ShoppingCart } from 'lucide-react';

function VendorProfileSkeleton() {
    return (
        <div className="space-y-6">
            <Card className="flex flex-col items-center p-6 md:flex-row md:items-start md:gap-8">
                <Skeleton className="h-32 w-32 rounded-full" />
                <div className="mt-4 text-center md:mt-0 md:text-left md:flex-1 space-y-2">
                    <Skeleton className="h-8 w-48 mx-auto md:mx-0" />
                    <Skeleton className="h-5 w-full max-w-md" />
                    <Skeleton className="h-5 w-full max-w-sm mt-1" />
                </div>
            </Card>
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold font-headline">Products</h2>
                <Skeleton className="h-10 w-36" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}><Skeleton className="h-80 w-full" /></Card>
                ))}
            </div>
        </div>
    )
}

export default function VendorPage() {
  const params = useParams();
  const vendorId = params.vendorId as string;
  const { user } = useUser();
  const firestore = useFirestore();

  const vendorRef = useMemoFirebase(
    () => (vendorId ? doc(firestore, 'vendors', vendorId) : null),
    [vendorId, firestore]
  );
  const { data: vendor, isLoading: isVendorLoading } = useDoc<Vendor>(vendorRef);

  const productsQuery = useMemoFirebase(
    () => (vendorId ? query(collection(firestore, 'products'), where('vendorId', '==', vendorId)) : null),
    [vendorId, firestore]
  );
  const { data: products, isLoading: areProductsLoading } = useCollection<Product>(productsQuery);
  
  const isOwner = user?.uid === vendorId;

  if (isVendorLoading || areProductsLoading) {
    return <VendorProfileSkeleton />;
  }

  if (!vendor) {
    return <div>Vendor not found.</div>;
  }
  
  const fallback = vendor.storeName.charAt(0).toUpperCase();

  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-center p-6 md:flex-row md:items-start md:gap-8">
        <Avatar className="h-32 w-32">
            {/* We'll use a generic avatar for now */}
            <AvatarFallback className="text-5xl">{fallback}</AvatarFallback>
        </Avatar>
        <div className="mt-4 text-center md:mt-0 md:text-left md:flex-1">
            <h1 className="text-3xl font-bold font-headline">{vendor.storeName}</h1>
            <p className="mt-2 text-muted-foreground">{vendor.storeDescription}</p>
        </div>
      </Card>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold font-headline">Products</h2>
        {isOwner && (
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Product
            </Button>
        )}
      </div>

       <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
            <CardContent className="flex-1">
              <CardTitle className="text-lg font-semibold">{product.name}</CardTitle>
              <CardDescription className="mt-2 text-sm">{product.description}</CardDescription>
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
                <p className="text-muted-foreground">This vendor has not added any products yet.</p>
            </div>
        )}
      </div>
    </div>
  );
}
