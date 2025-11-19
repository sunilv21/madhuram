
'use client';

import { Card, CardDescription, CardHeader, CardTitle } from './ui/card';
import Image from 'next/image';
import { touristAttractions } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';
import { Button } from './ui/button';
import { MapPin } from 'lucide-react';

export function TouristAttractionsSection() {

  if (touristAttractions.length === 0) {
    return null; // Don't render the section if there are no attractions
  }

  // Show only the first 4 attractions
  const featuredAttractions = touristAttractions.slice(0, 4);

  return (
    <section className="w-full bg-muted py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Explore Nearby</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Discover local attractions just moments away from our hotel.
                </p>
                </div>
            </div>
            <div className="mx-auto grid max-w-7xl items-start gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
                {featuredAttractions.map(attraction => {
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
            <div className="flex justify-center">
              <Button asChild size="lg">
                <Link href="/attractions">View All Attractions</Link>
              </Button>
            </div>
        </div>
    </section>
  );
}
