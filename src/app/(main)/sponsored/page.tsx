'use client';

import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collectionGroup, query, where } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Briefcase, Car } from 'lucide-react';

function SponsoredUserSkeleton() {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                    <CardContent className="p-4 flex flex-col items-center text-center gap-4">
                        <Skeleton className="h-24 w-24 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export default function SponsoredPage() {
  const firestore = useFirestore();

  const sponsoredUsersQuery = useMemoFirebase(
    () => (firestore ? query(collectionGroup(firestore, 'userProfile'), where('isSponsored', '==', true)) : null),
    [firestore]
  );
  const { data: sponsoredUsers, isLoading } = useCollection<UserProfile>(sponsoredUsersQuery);


  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
          <Star className="text-amber-500" />
          Sponsored Portals
        </h1>
        <p className="text-muted-foreground">Featured drivers and vendors. Support them directly!</p>
      </header>

      {isLoading && <SponsoredUserSkeleton />}

      {!isLoading && sponsoredUsers && sponsoredUsers.length > 0 && (
         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sponsoredUsers.map(user => {
                 const name = `${user.firstName} ${user.lastName}`;
                 const fallback = name.trim() ? name.charAt(0).toUpperCase() : 'U';

                return (
                    <Link key={user.id} href={`/users/${user.id}`} passHref>
                        <Card className="h-full hover:border-primary transition-colors cursor-pointer">
                            <CardContent className="p-4 flex flex-col items-center text-center gap-4">
                                <Avatar className="h-24 w-24 border-2 border-amber-400">
                                    <AvatarImage src={user.profilePictureUrl || undefined} alt={name} />
                                    <AvatarFallback className="text-3xl">{fallback}</AvatarFallback>
                                </Avatar>
                                <div className="space-y-1">
                                    <h3 className="font-bold text-lg">{name}</h3>
                                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                        {user.userType === 'driver' ? <Car className="h-4 w-4" /> : <Briefcase className="h-4 w-4" />}
                                        <span className="font-semibold capitalize">{user.userType}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )
            })}
         </div>
      )}
      
       {!isLoading && (!sponsoredUsers || sponsoredUsers.length === 0) && (
        <Card>
          <CardContent className="text-center py-24 text-muted-foreground">
              <p className="text-lg mb-2">No sponsored users yet.</p>
              <p>Check back later to see our featured members!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
