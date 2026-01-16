'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Star, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface RatingFormProps {
  rideId: string;
  raterId: string;
  rateeId: string;
}

const formSchema = z.object({
  ratingValue: z.number().min(1, 'Rating is required').max(5),
  reviewText: z.string().optional(),
});

export function RatingForm({ rideId, raterId, rateeId }: RatingFormProps) {
  const [loading, setLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ratingValue: 0,
      reviewText: '',
    },
  });

  const ratingValue = form.watch('ratingValue');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;

    setLoading(true);

    try {
      const ratingsCollection = collection(firestore, 'rides', rideId, 'ratings');
      const ratingData = {
        ...values,
        rideId,
        raterId,
        rateeId,
        ratingDate: serverTimestamp(),
      };
      addDocumentNonBlocking(ratingsCollection, ratingData);
      toast({
        title: 'Rating Submitted!',
        description: 'Thank you for your feedback.',
      });
    } catch (e: any) {
      console.error('Error submitting rating:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: e.message || 'Could not submit your rating.',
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
            <CardTitle>Rate Your Experience</CardTitle>
            <CardDescription>Your feedback helps us improve.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="ratingValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <div
                      className="flex items-center gap-1"
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={cn(
                            'h-8 w-8 cursor-pointer transition-colors',
                            (hoverRating >= star || ratingValue >= star)
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          )}
                          onMouseEnter={() => setHoverRating(star)}
                          onClick={() => field.onChange(star)}
                        />
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reviewText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Review (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Tell us more about your ride..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 className="animate-spin" /> : 'Submit Rating'}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

    