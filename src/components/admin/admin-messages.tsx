'use client';

import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { MessageToAdmin } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Check, Mail } from 'lucide-react';

export function AdminMessages() {
  const firestore = useFirestore();

  const messagesQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'adminMessages'), orderBy('timestamp', 'desc')) : null),
    [firestore]
  );

  const { data: messages, isLoading } = useCollection<MessageToAdmin>(messagesQuery);

  const handleMarkAsRead = (messageId: string) => {
    if (!firestore) return;
    const messageRef = doc(firestore, 'adminMessages', messageId);
    updateDocumentNonBlocking(messageRef, { isRead: true });
    toast({
        title: 'Message Updated',
        description: 'Message marked as read.',
    })
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Inbox</CardTitle>
        <CardDescription>Messages sent by users from the "Contact Admin" page.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4 space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></CardContent></Card>
          ))}
        {!isLoading && messages?.map((message) => (
          <Card key={message.id} className={message.isRead ? 'bg-muted/50' : ''}>
            <CardHeader>
                <CardTitle className="text-base font-medium">{message.senderName} <span className="text-sm text-muted-foreground font-normal">&lt;{message.senderEmail}&gt;</span></CardTitle>
                <CardDescription>
                    {message.timestamp ? formatDistanceToNow(message.timestamp.toDate(), { addSuffix: true }) : 'Just now'}
                </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{message.text}</p>
            </CardContent>
            <CardFooter>
                {!message.isRead && (
                    <Button variant="outline" size="sm" onClick={() => handleMarkAsRead(message.id)}>
                        <Check className="mr-2 h-4 w-4" /> Mark as Read
                    </Button>
                )}
                 {message.isRead && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> Read</p>
                 )}
            </CardFooter>
          </Card>
        ))}
         {!isLoading && (!messages || messages.length === 0) && (
            <div className="text-center py-12 text-muted-foreground">
                <Mail className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg">Your inbox is empty.</p>
            </div>
            )}
      </CardContent>
    </Card>
  );
}
