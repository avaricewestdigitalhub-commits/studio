'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import type { UserProfile, Vendor } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { MapPin } from 'lucide-react';

export function LocationEnforcer() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [permissionStatus, setPermissionStatus] = useState<PermissionState | 'prompt'>('prompt');
  const [isRoleRequired, setIsRoleRequired] = useState(false);

  // Get user profile
  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  // Check if user is a vendor
  const vendorQuery = useMemoFirebase(
    () => (user ? query(collection(firestore, 'vendors'), where('ownerId', '==', user.uid)) : null),
    [user, firestore]
  );
  const { data: vendors, isLoading: isVendorLoading } = useCollection<Vendor>(vendorQuery);

  const isLoading = isUserLoading || isProfileLoading || isVendorLoading;

  // Determine if the user's role requires location sharing
  useEffect(() => {
    if (isLoading) return;
    const isVendor = vendors && vendors.length > 0;
    const userRole = userProfile?.userType;
    if (userRole === 'driver' || userRole === 'agent' || isVendor) {
      setIsRoleRequired(true);
    } else {
      setIsRoleRequired(false);
    }
  }, [userProfile, vendors, isLoading]);

  // Handle location permissions and tracking
  useEffect(() => {
    if (!isRoleRequired || !user || !userProfileRef) return;

    let watchId: number | null = null;

    const checkAndWatchLocation = async () => {
      if (!navigator.geolocation) {
        toast({
          variant: 'destructive',
          title: 'Geolocation Not Supported',
          description: 'Your browser does not support location sharing.',
        });
        return;
      }

      // Check current permission status
      const status = await navigator.permissions.query({ name: 'geolocation' });
      setPermissionStatus(status.state);

      if (status.state === 'granted') {
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const newLocation = `${latitude}, ${longitude}`;
            // Avoid unnecessary writes if location hasn't changed much
            if (userProfile?.currentLocation !== newLocation) {
                updateDocumentNonBlocking(userProfileRef, { currentLocation: newLocation });
            }
          },
          (error) => {
            console.error('Error watching location:', error);
            toast({
              variant: 'destructive',
              title: 'Location Error',
              description: 'Could not track your location.',
            });
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      }

      status.onchange = () => {
        setPermissionStatus(status.state);
        if (status.state !== 'granted' && watchId !== null) {
          navigator.geolocation.clearWatch(watchId);
          watchId = null;
        }
      };
    };

    checkAndWatchLocation();

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isRoleRequired, user, userProfileRef, userProfile?.currentLocation]);

  if (isLoading || !isRoleRequired || permissionStatus === 'granted') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm">
      <Alert variant={permissionStatus === 'denied' ? 'destructive' : 'default'}>
        <MapPin className="h-4 w-4" />
        <AlertTitle>Location Sharing Required</AlertTitle>
        <AlertDescription>
          As a {userProfile?.userType || 'service provider'}, you must enable location sharing to be visible to customers on the map. Please update your browser settings to allow location access.
        </AlertDescription>
      </Alert>
    </div>
  );
}
