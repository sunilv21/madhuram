
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Phone, Mail } from 'lucide-react';
import { Footer } from '@/components/footer';

export default function ContactPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Get in Touch</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  We'd love to hear from you. Reach out with any questions or to plan your stay.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-12 py-12 lg:grid-cols-2">
                <div className="space-y-8">
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold">Contact Information</h2>
                        <p className="text-muted-foreground">Find us at our prime location or get in touch via phone or email.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <MapPin className="mt-1 h-6 w-6 text-primary" />
                            <div>
                                <h3 className="font-semibold">Our Address</h3>
                                <p className="text-muted-foreground">123 Luxury Lane, Paradise City, 12345</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <Phone className="mt-1 h-6 w-6 text-primary" />
                            <div>
                                <h3 className="font-semibold">Phone</h3>
                                <p className="text-muted-foreground">(123) 456-7890</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <Mail className="mt-1 h-6 w-6 text-primary" />
                            <div>
                                <h3 className="font-semibold">Email</h3>
                                <p className="text-muted-foreground">reservations@madhuram.com</p>
                            </div>
                        </div>
                    </div>
                </div>
                 <div className="space-y-4">
                    <h2 className="text-2xl font-bold">Send us a Message</h2>
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="Your Name" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="your@email.com" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea id="message" placeholder="Your message..." />
                    </div>
                    <Button>Send Message</Button>
                </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
