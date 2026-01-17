'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { doc, collection } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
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

export function AddVehicleForm() {
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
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
        description: 'You must be logged in to add a vehicle.',
      });
      return;
    }

    setLoading(true);

    try {
      const newVehicleRef = doc(collection(firestore, 'users', user.uid, 'vehicles'));
      
      const vehicleData = {
        id: newVehicleRef.id,
        driverId: user.uid,
        ...values,
      };
      
      setDocumentNonBlocking(newVehicleRef, vehicleData, {});

      toast({
        title: 'Vehicle Added!',
        description: 'Your new vehicle has been added to your profile.',
      });
      form.reset();

    } catch (e: any) {
      console.error('Error adding vehicle:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: e.message || 'Could not add your vehicle. Please try again.',
      });
    } finally {
        setLoading(false);
    }
  }

  return (
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Add a New Vehicle</CardTitle>
              <CardDescription>Fill out the details of the vehicle you want to add.</CardDescription>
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
                {loading ? <Loader2 className="animate-spin" /> : 'Add Vehicle'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
  );
}
