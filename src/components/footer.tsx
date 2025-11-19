
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  const quickLinks = [
    { href: '/about', label: 'About Us' },
    { href: '/rooms', label: 'Rooms' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/events', label: 'Events' },
    { href: '/menu', label: 'Menu' },
    { href: '/contact', label: 'Contact' },
  ];

  const legalLinks = [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/cancellation-policy', label: 'Cancellation Policy' },
    { href: '/service-agreement', label: 'Service Agreement' },
  ];

  return (
    <footer className="bg-muted text-muted-foreground">
      <div className="container mx-auto grid grid-cols-1 gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        {/* Logo and About */}
        <div className="flex flex-col items-start">
          <Link href="/" className="flex items-center gap-2 font-headline text-lg font-semibold text-foreground">
            <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
            <span>Madhuram</span>
          </Link>
          <p className="mt-4 text-sm">Experience unparalleled luxury and comfort. Your perfect getaway awaits.</p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase text-foreground">Direct Links</h3>
          <ul className="space-y-2">
            {quickLinks.map(link => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm hover:text-primary hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Details */}
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase text-foreground">Contact Us</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-1 h-4 w-4 flex-shrink-0 text-primary" />
              <span>123 Luxury Lane, Paradise City, 12345</span>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-1 h-4 w-4 flex-shrink-0 text-primary" />
              <a href="tel:1234567890" className="hover:text-primary hover:underline">(123) 456-7890</a>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-1 h-4 w-4 flex-shrink-0 text-primary" />
              <a href="mailto:reservations@madhuram.com" className="hover:text-primary hover:underline">reservations@madhuram.com</a>
            </li>
          </ul>
        </div>

        {/* Legal Links */}
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase text-foreground">Policies</h3>
          <ul className="space-y-2">
            {legalLinks.map(link => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm hover:text-primary hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t bg-muted/50 py-6">
        <div className="container mx-auto flex flex-col items-center justify-between px-4 text-sm md:flex-row">
          <p>&copy; {new Date().getFullYear()} Madhuram. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
