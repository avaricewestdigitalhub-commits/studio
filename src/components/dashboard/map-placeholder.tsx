'use client';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collectionGroup } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';

const mapImage = PlaceHolderImages.find(p => p.id === 'map-background');
const mapImageUrl = mapImage?.imageUrl || '';
const mapImageHint = mapImage?.imageHint || 'city map';

// Static positions for users on the map.
// In a real app, this would come from live location data.
const userPositions = [
  { top: '20%', left: '30%' },
  { top: '50%', left: '50%' },
  { top: '40%', left: '75%' },
  { top: '70%', left: '25%' },
  { top: '15%', left: '60%' },
  { top: '80%', left: '80%' },
  { top: '30%', left: '10%' },
  { top: '65%', left: '65%' },
];

export function MapPlaceholder() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const userProfilesQuery = useMemoFirebase(
    () => (firestore && user ? collectionGroup(firestore, 'userProfile') : null),
    [firestore, user]
  );
  const { data: users, isLoading: areProfilesLoading } = useCollection<UserProfile>(userProfilesQuery);

  const isLoading = isUserLoading || areProfilesLoading;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg shadow-lg border">
      <Image
        src={mapImageUrl}
        alt="Map background"
        fill
        className="object-cover"
        data-ai-hint={mapImageHint}
      />
      <div className="absolute inset-0 bg-black/10" />
      <TooltipProvider>
        {isLoading &&
          userPositions.map((pos, i) => (
             <div
                key={i}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{ top: pos.top, left: pos.left }}
              >
                <Skeleton className="h-10 w-10 rounded-full" />
             </div>
          ))
        }
        {!isLoading && users?.map((mapUser, index) => {
          const position = userPositions[index % userPositions.length];
          const name = `${mapUser.firstName} ${mapUser.lastName}`;
          const fallback = name.trim() ? name.charAt(0).toUpperCase() : 'U';

          return (
            <Link key={mapUser.id} href={`/users/${mapUser.id}`} passHref>
                <Tooltip>
                    <TooltipTrigger asChild>
                    <div
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                        style={{ top: position.top, left: position.left }}
                    >
                        <div className="p-1 bg-background rounded-full shadow-md">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={mapUser.profilePictureUrl || undefined} alt={name}/>
                                <AvatarFallback>{fallback}</AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                    </TooltipTrigger>
                    <TooltipContent>
                    <p>{name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{mapUser.userType}</p>
                    </TooltipContent>
                </Tooltip>
            </Link>
          );
        })}
      </TooltipProvider>
    </div>
  );
}
