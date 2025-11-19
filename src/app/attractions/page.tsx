
'use client';

import { Header } from '@/components/header';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { touristAttractions } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/footer';
import { useMemo } from 'react';
import type { TouristAttraction } from '@/lib/types';
import { MapPin } from 'lucide-react';

export default function AttractionsPage() {
  const categorizedAttractions = useMemo(() => {
    return touristAttractions.reduce((acc, attraction) => {
      const category = attraction.category || 'Other points of interest';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(attraction);
      return acc;
    }, {} as Record<string, TouristAttraction[]>);
  }, []);

  const categoryOrder = ['Nature and wildlife', 'History and architecture', 'Other points of interest'];

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Nearby Tourist Attractions</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Discover the best local sights and experiences just moments away from our hotel.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-7xl space-y-12 py-12">
              {categoryOrder.map(category => (
                categorizedAttractions[category] && (
                  <div key={category}>
                    <h2 className="font-headline text-2xl font-bold tracking-tighter sm:text-4xl mb-8">{category}</h2>
                    <div className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
                      {categorizedAttractions[category].map(attraction => {
                        const image = PlaceHolderImages.find(p => p.id === attraction.imageId);
                        if (!image) return null;
                        
                        return (
                          <Link href={`/attractions/${attraction.id}`} key={attraction.id}>
                            <Card className="overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl h-full">
                              <Image
                                src={image.imageUrl}
                                alt={attraction.name}
                                width={400}
                                height={300}
                                className="aspect-video w-full object-cover"
                                data-ai-hint={image.imageHint}
                              />
                              <CardHeader>
                                <CardTitle className="font-headline">{attraction.name}</CardTitle>
                                <div className="flex items-center gap-2 pt-2 text-sm text-muted-foreground">
                                    <MapPin className="h-4 w-4" />
                                    <span>{attraction.distance} from hotel</span>
                                </div>
                                <CardDescription className="pt-2">{attraction.description}</CardDescription>
                              </CardHeader>
                            </Card>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
