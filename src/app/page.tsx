
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Utensils, Wifi, ParkingSquare } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/header';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import type { Room } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Footer } from '@/components/footer';
import { TouristAttractionsSection } from '@/components/tourist-attractions-section';
import { GallerySection } from '@/components/gallery-section';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-1');
  const firestore = useFirestore();

  const featuredRoomsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rooms'), limit(3));
  }, [firestore]);

  const { data: featuredRooms, isLoading } = useCollection<Room>(featuredRoomsQuery);


  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="relative h-[60vh] w-full md:h-[80vh]">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-white">
            <h1 className="font-headline text-4xl font-bold md:text-7xl">Madhuram</h1>
            <p className="mt-4 max-w-2xl text-lg text-primary-foreground/90">
              Experience unparalleled luxury and comfort. Your perfect getaway awaits.
            </p>
            <div className="mt-8 flex gap-4">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/rooms">Book Your Stay</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="rooms" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Featured Rooms</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Discover our curated selection of rooms, each designed for your ultimate comfort and relaxation.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-6 py-12 lg:grid-cols-3 lg:gap-12">
              {isLoading && Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <Skeleton className="aspect-video w-full" />
                  <CardContent className="p-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="mt-2 h-4 w-full" />
                  </CardContent>
                  <CardFooter className="flex justify-between p-4 pt-0">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-10 w-1/3" />
                  </CardFooter>
                </Card>
              ))}
              {featuredRooms?.map((room) => {
                return (
                  <Card key={room.id} className="overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
                    <CardHeader className="p-0">
                      {room.imageUrls && room.imageUrls.length > 0 && (
                         <Image
                            src={room.imageUrls[0]}
                            alt={room.roomType}
                            width={400}
                            height={225}
                            className="aspect-video w-full object-cover"
                        />
                      )}
                    </CardHeader>
                    <CardContent className="p-4">
                      <CardTitle className="font-headline text-xl">{room.roomType}</CardTitle>
                      <CardDescription className="mt-2 line-clamp-2">A beautiful room with modern amenities.</CardDescription>
                    </CardContent>
                    <CardFooter className="flex justify-end p-4 pt-0">
                      <Button asChild>
                        <Link href={`/booking/${room.id}`}>View Details</Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
             {featuredRooms?.length === 0 && !isLoading && (
                <div className="text-center text-muted-foreground py-12">
                    No rooms available at the moment. Please check back later.
                </div>
            )}
          </div>
        </section>

        <section id="amenities" className="w-full bg-muted py-12 md:py-24 lg:py-32">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Luxury Amenities for a Perfect Stay
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                We offer a range of services to make your stay memorable, from fine dining to convenient facilities.
              </p>
            </div>
            <div className="mx-auto grid max-w-sm gap-8 sm:max-w-4xl sm:grid-cols-3">
              <div className="flex flex-col items-center gap-1">
                <Utensils className="h-10 w-10 text-primary" />
                <h3 className="text-lg font-bold">Fine Dining</h3>
                <p className="text-sm text-muted-foreground">Exquisite dishes prepared by our world-class chefs.</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Wifi className="h-10 w-10 text-primary" />
                <h3 className="text-lg font-bold">Free Wi-Fi</h3>
                <p className="text-sm text-muted-foreground">Stay connected with high-speed internet access.</p>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ParkingSquare className="h-10 w-10 text-primary" />
                <h3 className="text-lg font-bold">Secure Parking</h3>
                <p className="text-sm text-muted-foreground">Ample and secure parking for all our guests.</p>
              </div>
            </div>
          </div>
        </section>
        
        <GallerySection />
        <TouristAttractionsSection />

      </main>
      <Footer />
    </div>
  );
}
