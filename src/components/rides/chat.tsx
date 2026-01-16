'use client';

import { useState, useRef, useEffect } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, serverTimestamp } from 'firebase/firestore';
import type { Message } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

interface ChatProps {
  rideId: string;
}

export function Chat({ rideId }: ChatProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [message, setMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const messagesRef = useMemoFirebase(
    () => (firestore ? collection(firestore, 'rides', rideId, 'messages') : null),
    [firestore, rideId]
  );
  
  const messagesQuery = useMemoFirebase(
    () => (messagesRef ? query(messagesRef, orderBy('timestamp', 'asc')) : null),
    [messagesRef]
  );

  const { data: messages, isLoading } = useCollection<Message>(messagesQuery);
  
  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !user || !messagesRef) return;

    const newMessage: Omit<Message, 'id'> = {
      rideId,
      senderId: user.uid,
      text: message.trim(),
      timestamp: serverTimestamp(),
    };

    addDocumentNonBlocking(messagesRef, newMessage);
    setMessage('');
  };

  return (
    <Card className="flex flex-col h-[70vh]">
      <CardHeader>
        <CardTitle>In-Ride Chat</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-4 space-y-4">
             {isLoading && (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-10 w-3/5" />
                </div>
                 <div className="flex items-start gap-3 flex-row-reverse">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-10 w-3/5" />
                </div>
                 <div className="flex items-start gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-10 w-2/5" />
                </div>
              </div>
            )}
            {messages?.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex items-end gap-2',
                  msg.senderId === user?.uid ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[75%] rounded-lg p-3 text-sm',
                    msg.senderId === user?.uid
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <p>{msg.text}</p>
                   <p className={cn("text-xs mt-1",  msg.senderId === user?.uid ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                     {msg.timestamp ? formatDistanceToNow(msg.timestamp.toDate(), { addSuffix: true }) : 'sending...'}
                   </p>
                </div>
              </div>
            ))}
             {!isLoading && messages?.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                    <p>No messages yet. Start the conversation!</p>
                </div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            autoComplete="off"
            disabled={!user}
          />
          <Button type="submit" size="icon" disabled={!message.trim() || !user}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
