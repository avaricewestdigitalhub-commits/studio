'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { doc, collection } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(3, 'Store name must be at least 3 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
});

export default function BecomeVendorPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to become a vendor.',
      });
      return;
    }

    setLoading(true);

    try {
      const newVendorRef = doc(collection(firestore, 'vendors'));
      
      const vendorData = {
        id: newVendorRef.id,
        ownerId: user.uid,
        name: values.name,
        description: values.description,
        earnings: 0,
      };
      
      setDocumentNonBlocking(newVendorRef, vendorData, {});

      toast({
        title: 'Congratulations!',
        description: 'Your vendor account has been created. You can now access your vendor portal.',
      });

      router.push('/vendor');
    } catch (e) {
      console.error('Error creating vendor account:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not create your vendor account. Please try again.',
      });
    } finally {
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
        <p className="text-muted-foreground">Set up your store to start selling products.</p>
      </header>
      <Card className="max-w-2xl mx-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
              <CardDescription>Tell us about your store.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Max's Gadgets" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe what your store sells..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading || isUserLoading} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : 'Create My Store'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
