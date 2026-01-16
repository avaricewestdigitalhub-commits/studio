'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { UserProfile, Vendor } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { VendorEarnings } from '@/components/vendor/vendor-earnings';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { AddProductForm } from '@/components/vendor/add-product-form';
import { VendorProductList } from '@/components/vendor/vendor-product-list';

export default function VendorPortalPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const vendorQuery = useMemoFirebase(
    () => (user && firestore ? query(collection(firestore, 'vendors'), where('ownerId', '==', user.uid)) : null),
    [user, firestore]
  );
  
  const { data: vendors, isLoading: isVendorLoading } = useCollection<Vendor>(vendorQuery);

  const vendor = vendors?.[0];
  const isLoading = isUserLoading || isVendorLoading || isProfileLoading;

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
      
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
            <VendorEarnings vendor={vendor} userProfile={userProfile} isLoading={isLoading} />
        </div>
        <div className="md:col-span-2">
            <AddProductForm vendor={vendor} />
        </div>
      </div>
      <div>
        <VendorProductList vendorId={vendor.id} userProfile={userProfile} />
      </div>
    </div>
  );
}
