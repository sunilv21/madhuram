
'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { GalleryImage } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

const GalleryImageWrapper = ({ image, children }: { image: GalleryImage, children: React.ReactNode }) => {
    if (image.linkUrl) {
      return <Link href={image.linkUrl} target="_blank" rel="noopener noreferrer">{children}</Link>;
    }
    return <>{children}</>;
  };

export function GallerySection() {
    const firestore = useFirestore();

    const galleryQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'gallery'), orderBy('title'), limit(8));
    }, [firestore]);
    
    const { data: galleryImages, isLoading } = useCollection<GalleryImage>(galleryQuery);

    if (isLoading && !galleryImages) {
        return (
            <section className="w-full py-12 md:py-24 lg:py-32">
                <div className="container px-4 md:px-6">
                    <div className="flex flex-col items-center justify-center space-y-4 text-center">
                        <Skeleton className="h-10 w-1/2" />
                        <Skeleton className="h-6 w-3/4" />
                    </div>
                    <div className="grid grid-cols-1 gap-4 py-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {Array.from({length: 8}).map((_, i) => (
                            <div key={i} className="group relative aspect-square overflow-hidden rounded-lg">
                                <Skeleton className="w-full h-full" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        )
    }

    if (!galleryImages || galleryImages.length === 0) {
        return null; // Don't render the section if there are no images
    }

    return (
        <section id="gallery" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Gallery</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  A glimpse into the beauty and luxury of Madhuram.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 py-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {galleryImages?.map(image => (
                    <GalleryImageWrapper key={image.id} image={image}>
                        <div className={cn("group relative aspect-square overflow-hidden rounded-lg", image.linkUrl && "cursor-pointer")}>
                            <Image
                                src={image.imageUrl}
                                alt={image.title}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-110"
                                data-ai-hint={image.imageHint}
                            />
                            <div className="absolute inset-0 bg-black/20 transition-opacity group-hover:bg-black/40" />
                            <div className="absolute bottom-0 left-0 p-4">
                                <p className="text-sm font-semibold text-white">{image.title}</p>
                            </div>
                        </div>
                    </GalleryImageWrapper>
                ))}
            </div>
            <div className="flex justify-center">
                <Button asChild size="lg">
                    <Link href="/gallery">View Full Gallery</Link>
                </Button>
            </div>
          </div>
        </section>
    );
}
