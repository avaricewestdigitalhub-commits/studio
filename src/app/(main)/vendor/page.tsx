'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Vendor } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { VendorEarnings } from '@/components/vendor/vendor-earnings';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function VendorPortalPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const vendorQuery = useMemoFirebase(
    () => (user && firestore ? query(collection(firestore, 'vendors'), where('ownerId', '==', user.uid)) : null),
    [user, firestore]
  );
  
  const { data: vendors, isLoading: isVendorLoading } = useCollection<Vendor>(vendorQuery);

  const vendor = vendors?.[0];
  const isLoading = isUserLoading || isVendorLoading;

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }
  
  if (!vendor) {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold font-headline">Vendor Portal</h1>
                <p className="text-muted-foreground">Manage your store and products.</p>
            </header>
            <Card className="text-center">
                <CardHeader>
                <CardTitle>No Vendor Account Found</CardTitle>
                <CardDescription>It looks like you haven't set up a store yet.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/become-vendor">Create Your Store</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Vendor Portal</h1>
        <p className="text-muted-foreground">Welcome back, {vendor.name}!</p>
      </header>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-1">
            <VendorEarnings vendor={vendor} isLoading={isLoading} />
        </div>
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Manage Products</CardTitle>
                    <CardDescription>Add, edit, or remove products from your store.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Product management coming soon!</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
