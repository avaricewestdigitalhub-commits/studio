'use client';

import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Property } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '../ui/badge';

interface AgentPropertyListProps {
    agentId: string;
}

export function AgentPropertyList({ agentId }: AgentPropertyListProps) {
  const firestore = useFirestore();

  const propertiesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'properties'), where('agentId', '==', agentId)) : null),
    [firestore, agentId]
  );

  const { data: properties, isLoading } = useCollection<Property>(propertiesQuery);

  return (
    <Card>
        <CardHeader>
          <CardTitle>Your Properties</CardTitle>
          <CardDescription>A list of all properties you have listed.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px]">Image</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && (
                        Array.from({ length: 2 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-16 w-16 rounded-md" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                        </TableRow>
                        ))
                    )}
                    {!isLoading && properties?.map((property) => (
                        <TableRow key={property.id}>
                            <TableCell>
                                <Image
                                    src={property.imageUrl || 'https://placehold.co/400'}
                                    alt={property.title}
                                    width={64}
                                    height={64}
                                    className="rounded-md object-cover"
                                />
                            </TableCell>
                            <TableCell className="font-medium">{property.title}</TableCell>
                            <TableCell><Badge variant="outline">{property.status}</Badge></TableCell>
                            <TableCell className="text-right font-medium">${property.price.toLocaleString()}</TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && (!properties || properties.length === 0) && (
                        <TableRow>
                        <TableCell colSpan={4} className="text-center h-24">
                            You haven't listed any properties yet.
                        </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
