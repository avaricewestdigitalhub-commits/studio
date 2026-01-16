'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { DriverDocument } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export function DocumentList() {
    const { user } = useUser();
    const firestore = useFirestore();

    const documentsQuery = useMemoFirebase(
        () => (user && firestore ? query(collection(firestore, 'users', user.uid, 'documents'), orderBy('uploadedAt', 'desc')) : null),
        [user, firestore]
    );

    const { data: documents, isLoading } = useCollection<DriverDocument>(documentsQuery);

  return (
    <Card>
        <CardHeader>
          <CardTitle>Your Documents</CardTitle>
          <CardDescription>A list of all documents you have uploaded for verification.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Uploaded</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Link</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && (
                        Array.from({ length: 2 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-9 w-10 ml-auto" /></TableCell>
                        </TableRow>
                        ))
                    )}
                    {!isLoading && documents?.map((doc) => (
                        <TableRow key={doc.id}>
                            <TableCell className="font-medium">{doc.documentType}</TableCell>
                             <TableCell>
                                {doc.uploadedAt ? format(doc.uploadedAt.toDate(), 'PP') : 'N/A'}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className={cn(
                                    doc.status === 'approved' && 'border-green-500 text-green-500',
                                    doc.status === 'rejected' && 'border-red-500 text-red-500',
                                    doc.status === 'pending' && 'border-amber-500 text-amber-500',
                                )}>
                                    {doc.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button asChild variant="ghost" size="icon">
                                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {!isLoading && (!documents || documents.length === 0) && (
                        <TableRow>
                        <TableCell colSpan={4} className="text-center h-24">
                            You haven't uploaded any documents yet.
                        </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
