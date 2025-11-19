
'use client';

import { useParams } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { touristAttractions } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, MapPin, Navigation } from 'lucide-react';

export default function AttractionDetailPage() {
  const { attractionId } = useParams();
  const attraction = touristAttractions.find(attr => attr.id === attractionId);
  const image = attraction ? PlaceHolderImages.find(p => p.id === attraction.imageId) : null;

  if (!attraction) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center text-center">
            <div>
                <h1 className="text-2xl font-bold">Attraction not found</h1>
                <p className="text-muted-foreground">The attraction you're looking for doesn't exist.</p>
                <Button asChild className="mt-4">
                    <Link href="/attractions">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Attractions
                    </Link>
                </Button>
            </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
              <div className="relative">
                {image && (
                  <Image
                    src={image.imageUrl}
                    alt={attraction.name}
                    width={800}
                    height={600}
                    className="aspect-video w-full rounded-lg object-cover"
                    data-ai-hint={image.imageHint}
                  />
                )}
              </div>
              <div className="flex flex-col justify-center space-y-6">
                <div className="space-y-2">
                  <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">{attraction.name}</h1>
                   <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{attraction.distance} from hotel</span>
                    </div>
                  <p className="text-lg text-muted-foreground">{attraction.description}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild size="lg">
                        <Link href={attraction.directionsUrl} target="_blank">
                            <Navigation className="mr-2 h-5 w-5" />
                            Get Directions
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg">
                        <Link href="/attractions">
                            <ArrowLeft className="mr-2 h-5 w-5" />
                            All Attractions
                        </Link>
                    </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
