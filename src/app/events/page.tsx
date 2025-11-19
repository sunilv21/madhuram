'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { format, isToday, isFuture } from 'date-fns';
import { Calendar, MapPin, ThumbsUp } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { Event } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Footer } from '@/components/footer';
import { TouristAttractionsSection } from '@/components/tourist-attractions-section';
import { Badge, badgeVariants } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function EventsPage() {
  const firestore = useFirestore();
  const [interestedEvents, setInterestedEvents] = useState<string[]>([]);

  useEffect(() => {
    // Load interested events from localStorage on component mount
    const storedEvents = localStorage.getItem('interestedEvents');
    if (storedEvents) {
      setInterestedEvents(JSON.parse(storedEvents));
    }
  }, []);

  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'desc'));
  }, [firestore]);

  const { data: events, isLoading } = useCollection<Event>(eventsQuery);

  const getEventStatus = (eventDate: Date): { text: 'Today' | 'Upcoming' | 'Completed'; variant: 'default' | 'success' | 'destructive' } => {
    if (isToday(eventDate)) {
      return { text: 'Today', variant: 'default' };
    }
    if (isFuture(eventDate)) {
      return { text: 'Upcoming', variant: 'success' };
    }
    return { text: 'Completed', variant: 'destructive' };
  };

  const handleInterestClick = (event: Event) => {
    if (!firestore || interestedEvents.includes(event.id)) return;

    const eventRef = doc(firestore, 'events', event.id);
    // This is an optimistic update. The UI will reflect the change immediately.
    // The security rules allow this specific increment operation without being authenticated.
    const newCount = (event.interestedCount || 0) + 1;
    updateDocumentNonBlocking(eventRef, { interestedCount: newCount });


    const updatedInterestedEvents = [...interestedEvents, event.id];
    setInterestedEvents(updatedInterestedEvents);
    localStorage.setItem('interestedEvents', JSON.stringify(updatedInterestedEvents));
  };


  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-8 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Upcoming Events</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Discover the exciting events we have planned at Madhuram.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-4xl gap-8 py-12">
                {isLoading && Array.from({length: 2}).map((_, i) => (
                    <Card key={i} className="w-full">
                        <CardHeader>
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-4 w-full mt-2" />
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <Skeleton className="h-5 w-1/3" />
                            <Skeleton className="h-5 w-1/3" />
                        </CardContent>
                    </Card>
                ))}
                {!isLoading && events && events.length > 0 ? (
                    events.map((event) => {
                        const eventDate = new Date(event.date);
                        const status = getEventStatus(eventDate);
                        const isInterested = interestedEvents.includes(event.id);
                        return (
                        <Card key={event.id} className="w-full">
                            <CardHeader>
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <CardTitle className="font-headline text-2xl">{event.name}</CardTitle>
                                        <CardDescription>{event.description}</CardDescription>
                                    </div>
                                    <Badge variant={status.variant}>{status.text}</Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <span>{format(eventDate, "MMMM dd, yyyy")}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    <span>{event.location}</span>
                                </div>
                            </CardContent>
                            {status.text !== 'Completed' && (
                                <CardFooter className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <Button
                                        onClick={() => handleInterestClick(event)}
                                        disabled={isInterested}
                                        variant={isInterested ? 'secondary' : 'default'}
                                    >
                                        <ThumbsUp className="mr-2 h-4 w-4" />
                                        {isInterested ? "You're Interested" : "I'm Interested"}
                                    </Button>
                                    {event.interestedCount > 0 && (
                                        <div className="flex items-center text-sm text-muted-foreground">
                                            <ThumbsUp className="mr-2 h-4 w-4" />
                                            <span>{event.interestedCount} {event.interestedCount === 1 ? 'person is' : 'people are'} interested</span>
                                        </div>
                                    )}
                                </CardFooter>
                            )}
                        </Card>
                        )
                    })
                ) : !isLoading && (
                    <div className="text-center text-muted-foreground col-span-full py-12">
                        <p>There are no upcoming events at this time. Please check back soon!</p>
                    </div>
                )}
            </div>
          </div>
        </section>
        <TouristAttractionsSection />
      </main>
      <Footer />
    </div>
  );
}
