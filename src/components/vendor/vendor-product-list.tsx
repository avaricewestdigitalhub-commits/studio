'use client';

import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Product, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/currency';

interface VendorProductListProps {
    vendorId: string;
    userProfile: UserProfile | null;
}

export function VendorProductList({ vendorId, userProfile }: VendorProductListProps) {
  const firestore = useFirestore();

  const productsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'products'), where('vendorId', '==', vendorId)) : null),
    [firestore, vendorId]
  );

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  return (
    <Card>
        <CardHeader>
          <CardTitle>Your Products</CardTitle>
          <CardDescription>A list of all products in your store.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px]">Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && (
                        Array.from({ length: 2 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-16 w-16 rounded-md" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                        </TableRow>
                        ))
                    )}
                    {!isLoading && products?.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                <Image
                                    src={product.imageUrl || 'https://placehold.co/400'}
                                    alt={product.name}
                                    width={64}
                                    height={64}
                                    className="rounded-md object-cover"
                                />
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(product.price, userProfile?.currency)}</TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && (!products || products.length === 0) && (
                        <TableRow>
                        <TableCell colSpan={3} className="text-center h-24">
                            You haven't added any products yet.
                        </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
