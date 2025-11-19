
'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Users, Info, IndianRupee } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Room } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Footer } from '@/components/footer';
import { TouristAttractionsSection } from '@/components/tourist-attractions-section';
import { Checkbox } from '@/components/ui/checkbox';

export default function RoomsPage() {
  const firestore = useFirestore();

  const roomsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rooms'), orderBy('pricePerNight'));
  }, [firestore]);

  const { data: rooms, isLoading } = useCollection<Room>(roomsQuery);

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Our Rooms</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Choose from our exquisite collection of rooms, each offering a unique blend of comfort and style.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-5xl space-y-8 py-12">
              {isLoading && Array.from({length: 3}).map((_, i) => (
                <Card key={i} className="w-full overflow-hidden">
                   <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-6 p-6">
                        <Skeleton className="aspect-video w-full" />
                        <div className='flex flex-col md:flex-row justify-between w-full gap-6'>
                            <div>
                                <Skeleton className="h-7 w-3/4 mb-2" />
                                <Skeleton className="h-5 w-full mb-4" />
                                <Skeleton className="h-5 w-1/4" />
                            </div>
                             <div className="flex flex-col items-end justify-between">
                                <Skeleton className="h-8 w-1/3" />
                                <Skeleton className="h-12 w-24" />
                             </div>
                        </div>
                   </div>
                </Card>
              ))}

              {rooms?.map((room) => {
                return (
                  <Card key={room.id} id={room.id} className="w-full overflow-hidden transition-all duration-300 hover:shadow-lg">
                    <div className="grid grid-cols-1 md:grid-cols-[250px_1fr]">
                        {room.imageUrls && room.imageUrls.length > 0 ? (
                            <div className="relative">
                                <Image
                                    src={room.imageUrls[0]}
                                    alt={room.roomType}
                                    width={250}
                                    height={200}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        ) : (
                             <div className="relative bg-muted flex items-center justify-center">
                                <Image
                                    src="/logo.png"
                                    alt="Hotel Logo"
                                    width={80}
                                    height={80}
                                    className="object-contain"
                                />
                            </div>
                        )}
                        <div className="flex flex-col md:flex-row justify-between p-6">
                            <div>
                                <h2 className="text-xl font-bold font-headline">{room.roomType}</h2>
                                <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                                    <Users className="h-5 w-5" />
                                    <span>{room.capacity} Guests</span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">Room Rates Inclusive of Tax</p>
                            </div>
                            <div className="flex flex-col items-start md:items-end justify-between mt-4 md:mt-0">
                                 <div className="flex items-center gap-4 w-full md:w-auto mt-4 md:mt-0">
                                    <Button asChild size="lg">
                                        <Link href={`/booking/${room.id}`}>View Details</Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                  </Card>
                );
              })}
               {rooms?.length === 0 && !isLoading && (
                    <div className="col-span-full text-center text-muted-foreground py-12">
                        <p>No rooms are available at the moment. Please check back later.</p>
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
