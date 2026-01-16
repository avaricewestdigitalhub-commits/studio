'use client';

import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collectionGroup, query, doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Badge } from '../ui/badge';
import { Label } from '../ui/label';

export function UserManagement() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(
    () => (firestore ? query(collectionGroup(firestore, 'userProfile')) : null),
    [firestore]
  );

  const { data: users, isLoading } = useCollection<UserProfile>(usersQuery);

  const handleToggle = (userId: string, field: 'isVerified' | 'isSponsored', currentValue: boolean) => {
    if (!firestore) return;
    const userProfileRef = doc(firestore, 'users', userId, 'userProfile', userId);
    updateDocumentNonBlocking(userProfileRef, { [field]: !currentValue });
    toast({
        title: 'User Updated',
        description: `User's ${field} status has been changed.`,
    })
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>View and manage all users in the system.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>User Type</TableHead>
              <TableHead>Verified Driver</TableHead>
              <TableHead>Sponsored Agent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-12" /></TableCell>
                </TableRow>
              ))}
            {!isLoading && users?.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.firstName} {user.lastName}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{user.userType}</Badge></TableCell>
                <TableCell>
                  {user.userType === 'driver' && (
                    <div className="flex items-center space-x-2">
                        <Switch
                            id={`verify-${user.id}`}
                            checked={user.isVerified}
                            onCheckedChange={() => handleToggle(user.id, 'isVerified', !!user.isVerified)}
                        />
                         <Label htmlFor={`verify-${user.id}`}>{user.isVerified ? 'Yes' : 'No'}</Label>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  {user.userType === 'agent' && (
                    <div className="flex items-center space-x-2">
                        <Switch
                            id={`sponsor-${user.id}`}
                            checked={user.isSponsored}
                            onCheckedChange={() => handleToggle(user.id, 'isSponsored', !!user.isSponsored)}
                        />
                        <Label htmlFor={`sponsor-${user.id}`}>{user.isSponsored ? 'Yes' : 'No'}</Label>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
             {!isLoading && (!users || users.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
