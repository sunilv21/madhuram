
'use client';
import { Header } from '@/components/header';
import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { GalleryImage } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Footer } from '@/components/footer';
import { TouristAttractionsSection } from '@/components/tourist-attractions-section';

export default function GalleryPage() {
    const firestore = useFirestore();

    const galleryQuery = useMemoFirebase(() => {
      if (!firestore) return null;
      return query(collection(firestore, 'gallery'), orderBy('title'));
    }, [firestore]);
  
    const { data: galleryImages, isLoading } = useCollection<GalleryImage>(galleryQuery);

    const GalleryImageWrapper = ({ image, children }: { image: GalleryImage, children: React.ReactNode }) => {
        if (image.linkUrl) {
          return <Link href={image.linkUrl} target="_blank" rel="noopener noreferrer">{children}</Link>;
        }
        return <>{children}</>;
      };

    return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Gallery</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  A glimpse into the beauty and luxury of Madhuram.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 py-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {isLoading && Array.from({length: 8}).map((_, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-lg">
                        <Skeleton className="w-full h-full" />
                    </div>
                ))}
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
                {!isLoading && galleryImages?.length === 0 && (
                    <div className="col-span-full text-center text-muted-foreground">
                        No images have been added to the gallery yet.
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
