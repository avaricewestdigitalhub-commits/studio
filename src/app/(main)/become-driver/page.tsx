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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, useFirestore, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  make: z.string().min(1, 'Vehicle make is required.'),
  model: z.string().min(1, 'Vehicle model is required.'),
  year: z.coerce.number().min(2000, 'Vehicle must be year 2000 or newer.').max(new Date().getFullYear() + 1),
  licensePlate: z.string().min(3, 'License plate must be at least 3 characters.'),
  vehicleType: z.string().min(1, 'Please select a vehicle type.'),
});

const vehicleTypes = ['Sedan', 'SUV', 'Truck', 'Van', 'Coupe', 'Motorcycle'];

export default function BecomeDriverPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      make: '',
      model: '',
      year: new Date().getFullYear(),
      licensePlate: '',
      vehicleType: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to become a driver.',
      });
      return;
    }

    setLoading(true);

    try {
      // Create a reference for a new vehicle document with an auto-generated ID
      const newVehicleRef = doc(collection(firestore, 'users', user.uid, 'vehicles'));
      const userProfileRef = doc(firestore, 'users', user.uid, 'userProfile', user.uid);
      
      const vehicleData = {
        id: newVehicleRef.id,
        driverId: user.uid,
        ...values,
      };
      
      setDocumentNonBlocking(newVehicleRef, vehicleData, {});
      updateDocumentNonBlocking(userProfileRef, { userType: 'driver' });

      toast({
        title: 'Application Submitted!',
        description: 'Your driver application is pending verification. We will notify you once approved.',
      });

      router.push('/driver');
    } catch (e) {
      console.error('Error creating driver application:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not submit your application. Please try again.',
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
        <h1 className="text-3xl font-bold font-headline">Become a Driver</h1>
        <p className="text-muted-foreground">Register your vehicle to start earning.</p>
      </header>
      <Card className="max-w-2xl mx-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Vehicle Information</CardTitle>
              <CardDescription>Fill out the details of the vehicle you'll be using.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="make"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Make</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Toyota" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Camry" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="year"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Year</FormLabel>
                            <FormControl>
                            <Input type="number" placeholder="e.g., 2022" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="licensePlate"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>License Plate</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., ABC-123" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
                 <FormField
                    control={form.control}
                    name="vehicleType"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Vehicle Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a vehicle type" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {vehicleTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : 'Submit Application'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
