'use client';
import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { CreditCard, PlusCircle, Loader2, Settings } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [isSaving, setIsSaving] = useState(false);

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profilePictureUrl, setProfilePictureUrl] = useState('');
  const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);
  const [currency, setCurrency] = useState<'USD' | 'KES' | undefined>(undefined);


  useEffect(() => {
    if (userProfile) {
      setName(`${userProfile.firstName} ${userProfile.lastName}`);
      setEmail(userProfile.email);
      setProfilePictureUrl(userProfile.profilePictureUrl || '');
      setCurrency(userProfile.currency || 'KES');
    }
  }, [userProfile]);

  const handleSaveChanges = () => {
    if (userProfileRef) {
      setIsSaving(true);
      const [firstName, ...lastName] = name.split(' ');
      updateDocumentNonBlocking(userProfileRef, { firstName, lastName: lastName.join(' '), email });
      toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
      setIsSaving(false);
    }
  };

  const handlePictureSave = () => {
    if (userProfileRef) {
        updateDocumentNonBlocking(userProfileRef, { profilePictureUrl });
        toast({ title: 'Profile Picture Updated', description: 'Your new picture has been saved.' });
        setIsUrlDialogOpen(false);
    }
  }

  const handleCurrencyChange = (newCurrency: 'USD' | 'KES') => {
    setCurrency(newCurrency);
    if (userProfileRef) {
      updateDocumentNonBlocking(userProfileRef, { currency: newCurrency });
      toast({ title: 'Currency Updated', description: `Your currency has been set to ${newCurrency}.` });
    }
  };

  const isLoading = isUserLoading || isProfileLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold font-headline">My Profile</h1>
          <p className="text-muted-foreground">Manage your account settings and preferences.</p>
        </header>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-1">
            <Card>
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Skeleton className="h-24 w-24 rounded-full mb-4" />
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-40" />
              </CardContent>
            </Card>
          </div>
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details here.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Skeleton className="h-10 w-full" />
                </div>
                <Button disabled><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <div>User profile not found.</div>;
  }
  
  const fallback = name ? name.charAt(0).toUpperCase() : '';

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences.</p>
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardContent className="p-6 flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={userProfile.profilePictureUrl || undefined} alt={name} />
                <AvatarFallback>{fallback}</AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{name}</h2>
              <p className="text-muted-foreground">{userProfile.email}</p>
              <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" className="mt-4">
                        Change Picture
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                    <DialogTitle>Change Profile Picture</DialogTitle>
                    <DialogDescription>
                        Paste an image URL below. Make sure it's a direct link to an image file.
                    </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="imageUrl" className="text-right">
                                Image URL
                            </Label>
                            <Input
                            id="imageUrl"
                            value={profilePictureUrl}
                            onChange={(e) => setProfilePictureUrl(e.target.value)}
                            className="col-span-3"
                            placeholder="https://example.com/image.png"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button onClick={handlePictureSave}>Save</Button>
                    </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Button onClick={handleSaveChanges} disabled={isSaving}>
                {isSaving ? <Loader2 className="animate-spin mr-2" /> : null}
                Save Changes
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings /> Preferences</CardTitle>
              <CardDescription>Customize your app experience.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={currency} onValueChange={handleCurrencyChange}>
                        <SelectTrigger id="currency" className="w-[180px]">
                            <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="USD">USD ($)</SelectItem>
                            <SelectItem value="KES">KES (KSh)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Password</CardTitle>
              <CardDescription>Change your password.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" type="password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input id="new-password" type="password" />
              </div>
              <Button>Update Password</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods</CardTitle>
              <CardDescription>Add or remove payment methods.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Payment methods would be fetched from a sub-collection */}
              <div className="flex items-center justify-between rounded-md border p-4">
                  <div className="flex items-center gap-4">
                    <CreditCard className="h-6 w-6 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Visa ending in 4242</p>
                      <p className="text-sm text-muted-foreground">Expires 12/26</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">Remove</Button>
                </div>
              <Button variant="outline" className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Method
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
