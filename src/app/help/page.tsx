
'use client';
import { Header } from '@/components/header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, Mail } from 'lucide-react';

const WhatsAppIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 text-primary"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );

export default function HelpPage() {
  const faqs = [
    {
      question: 'How do I book a room?',
      answer:
        'You can book a room directly through our website. Navigate to the "Rooms" page, select your desired room, and click "View Details" to proceed with the booking process. You will be asked to select your check-in and check-out dates and provide your details.',
    },
    {
      question: 'What is the cancellation policy?',
      answer:
        'Our standard cancellation policy allows for free cancellation up to 48 hours before check-in. For more details on different rates and group bookings, please see our full Cancellation Policy page.',
    },
    {
      question: 'How do I request room service?',
      answer:
        'You can request room service, including food orders, cleaning, and laundry, through the "Service Requests" or "Food Orders" section of your account page. For in-house guests, you can also use the phone in your room to dial the front desk.',
    },
    {
      question: 'What are the check-in and check-out times?',
      answer:
        'Our standard check-in time is 12:00 PM (Noon) and check-out time is 11:00 AM. If you require an early check-in or late check-out, please contact us in advance, and we will do our best to accommodate your request.',
    },
    {
        question: 'Is parking available at the hotel?',
        answer:
            'Yes, we offer complimentary and secure parking for all our guests during their stay. Valet parking is also available upon request.'
    },
    {
        question: 'What are the dining options available?',
        answer:
            'We have a multi-cuisine restaurant offering a wide range of dishes. You can explore the full menu on our "Menu" page. In-room dining is also available 24/7.'
    },
    {
        question: 'Can I make a special request for my stay?',
        answer:
            'Absolutely. You can add special requests (e.g., for a specific view, extra pillows, or to note a special occasion) during the booking process or by contacting our front desk directly after you have made your reservation.'
    }
  ];

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container mx-auto max-w-4xl px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">
                  Help & Support
                </h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Have questions? We're here to help. Find answers to common questions below or contact us directly.
                </p>
              </div>
            </div>

            <div className="mx-auto mt-12 grid grid-cols-1 gap-12 md:grid-cols-3">
              <div className="md:col-span-2">
                <div className="text-left">
                    <h2 className="mb-6 text-2xl font-bold">Frequently Asked Questions</h2>
                    <Accordion type="single" collapsible className="w-full">
                      {faqs.map((faq, index) => (
                        <AccordionItem key={index} value={`item-${index}`}>
                          <AccordionTrigger>{faq.question}</AccordionTrigger>
                          <AccordionContent>{faq.answer}</AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                </div>
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Contact Support</CardTitle>
                    <CardDescription>
                      Can't find your answer? Our team is ready to assist you.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Phone className="h-5 w-5 text-primary" />
                      <a href="tel:1234567890" className="text-muted-foreground hover:text-primary">
                        (123) 456-7890
                      </a>
                    </div>
                    <div className="flex items-center gap-4">
                      <Mail className="h-5 w-5 text-primary" />
                      <a href="mailto:support@madhuram.com" className="text-muted-foreground hover:text-primary">
                        support@madhuram.com
                      </a>
                    </div>
                    <div className="flex items-center gap-4">
                        <WhatsAppIcon />
                      <a href="https://wa.me/911234567890" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                        Chat on WhatsApp
                      </a>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
