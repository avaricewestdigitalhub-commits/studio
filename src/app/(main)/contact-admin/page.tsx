'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useUser, useFirestore, addDocumentNonBlocking, useDoc, useMemoFirebase } from '@/firebase';
import { toast } from '@/hooks/use-toast';
import { Loader2, MessageSquare } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';


const formSchema = z.object({
  text: z.string().min(10, 'Message must be at least 10 characters.'),
});

export default function ContactAdminPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'userProfile', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore || !userProfile) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to send a message.',
      });
      return;
    }

    setLoading(true);

    try {
      const messagesCollection = collection(firestore, 'adminMessages');
      
      const messageData = {
        senderId: user.uid,
        senderName: `${userProfile.firstName} ${userProfile.lastName}`,
        senderEmail: userProfile.email,
        text: values.text,
        timestamp: serverTimestamp(),
        isRead: false,
      };
      
      addDocumentNonBlocking(messagesCollection, messageData);

      toast({
        title: 'Message Sent!',
        description: 'An administrator will get back to you shortly.',
      });

      router.push('/');
    } catch (e) {
      console.error('Error sending message:', e);
      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: 'Could not send your message. Please try again.',
      });
    } finally {
        setLoading(false);
    }
  }
  
  const isLoadingPage = isUserLoading || isProfileLoading;

  return (
    <div className="space-y-6">
       <header>
        <h1 className="text-3xl font-bold font-headline">Contact Admin</h1>
        <p className="text-muted-foreground">Send a message to the support team.</p>
      </header>
      <Card className="max-w-2xl mx-auto">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><MessageSquare /> Send a Message</CardTitle>
              <CardDescription>
                Have a question, feedback, or need help with verification? Let us know.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Message</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Type your message here..." {...field} rows={6} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading || isLoadingPage} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : 'Send Message'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
