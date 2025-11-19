
import { Header } from '@/components/header';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Leaf } from 'lucide-react';
import { Footer } from '@/components/footer';

export default function AboutPage() {
    const aboutImage = PlaceHolderImages.find(img => img.id === 'gallery-4');

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Our Story</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Welcome to Madhuram, where hospitality is not just a service, but a tradition.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-2 lg:gap-12">
              {aboutImage && <Image
                src={aboutImage.imageUrl}
                alt={aboutImage.description}
                width={550}
                height={310}
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center sm:w-full lg:order-last"
                data-ai-hint={aboutImage.imageHint}
              />}
              <div className="flex flex-col justify-center space-y-4">
                <ul className="grid gap-6">
                  <li>
                    <div className="grid gap-1">
                      <h3 className="text-xl font-bold">Our Mission</h3>
                      <p className="text-muted-foreground">
                        To provide an unparalleled experience of luxury and comfort, making every stay a cherished memory. We blend modern elegance with timeless service to create a haven of tranquility for our guests.
                      </p>
                    </div>
                  </li>
                  <li>
                    <div className="grid gap-1">
                      <h3 className="text-xl font-bold">Our Values</h3>
                      <p className="text-muted-foreground">
                        Excellence, integrity, and warmth are the pillars of our foundation. We are committed to sustainability and community, ensuring that our presence is a positive one for both our guests and our environment.
                      </p>
                    </div>
                  </li>
                   <li>
                    <div className="grid gap-1">
                      <h3 className="text-xl font-bold">Our Commitment</h3>
                      <p className="text-muted-foreground">
                        From the finest linens to the most exquisite dining, every detail at Madhuram is curated with your well-being in mind. We invite you to be our guest and discover the art of hospitality.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
