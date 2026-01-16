'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { doc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useUser, useFirestore, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  storeName: z.string().min(3, 'Store name must be at least 3 characters.'),
  storeDescription: z.string().max(280, 'Description must be 280 characters or less.').optional(),
});

export default function BecomeVendorPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      storeName: '',
      storeDescription: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to become a vendor.',
      });
      return;
    }

    setLoading(true);

    try {
      const vendorRef = doc(firestore, 'vendors', user.uid);
      const userProfileRef = doc(firestore, 'users', user.uid, 'userProfile', user.uid);

      const vendorData = {
        id: user.uid,
        userId: user.uid,
        storeName: values.storeName,
        storeDescription: values.storeDescription || '',
      };
      
      setDocumentNonBlocking(vendorRef, vendorData, { merge: true });
      updateDocumentNonBlocking(userProfileRef, { userType: 'vendor' });

      toast({
        title: 'Congratulations!',
        description: 'You are now a vendor. You will be redirected to your store page.',
      });

      router.push(`/vendor/${user.uid}`);
    } catch (e) {
      console.error('Error creating vendor:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not create your vendor profile. Please try again.',
      });
      setLoading(false);
    }
  }

  if (isUserLoading) {
    return <div className="text-center p-8">Loading user data...</div>
  }

  return (
    <div className="space-y-6">
       <header>
        <h1 className="text-3xl font-bold font-headline">Become a Vendor</h1>
        <p className="text-muted-foreground">Set up your store and start selling in the marketplace.</p>
      </header>
      <Card className="max-w-2xl mx-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Create Your Store</CardTitle>
              <CardDescription>Fill out the details below to get started.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="storeName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Max's Car Essentials" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="storeDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Tell us about your store..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : 'Create Store'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
