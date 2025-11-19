
import { Header } from '@/components/header';

export default function CancellationPolicyPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container prose prose-lg mx-auto max-w-4xl px-4 md:px-6">
            <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Cancellation Policy</h1>
            <p className="lead">Last updated: {new Date().toLocaleDateString()}</p>
            
            <h2>Room Reservations</h2>
            <h3>1. Standard Rate Cancellations</h3>
            <p>Reservations made at our standard rate can be cancelled free of charge up to 48 hours before the check-in date (12:00 PM local time). Cancellations made within 48 hours of check-in will be subject to a cancellation fee equivalent to the first night's stay plus any applicable taxes.</p>

            <h3>2. Non-Refundable Rate Cancellations</h3>
            <p>Reservations booked under a "Non-Refundable," "Advance Purchase," or any other prepaid rate are non-refundable and non-transferable. No refunds or credits will be issued for cancellations, no-shows, or early departures.</p>
            
            <h3>3. Modifications</h3>
            <p>Changes to reservation dates are subject to availability and may result in a rate change. Date modifications made within the 48-hour cancellation window may be treated as a cancellation and subject to the corresponding fee.</p>

            <h3>4. No-Shows</h3>
            <p>If you do not check in on your scheduled arrival date and do not alert us, your reservation will be considered a no-show. The reservation will be cancelled, and you will be charged a fee equivalent to the first night's stay for standard rates, or the full amount for non-refundable rates.</p>

            <h3>5. Group Bookings</h3>
            <p>Cancellation policies for group bookings (5 or more rooms) are stricter and will be outlined in the group booking contract. Please refer to your specific contract or contact our events team for details.</p>

            <h2>Food & Dining</h2>
            <h3>1. In-Room Dining (Food Orders)</h3>
            <p>Once an in-room dining order is placed and confirmed via your account, it is considered final. Cancellations are not permitted as the kitchen begins preparation immediately. If you need to make an adjustment, please call the front desk immediately, but we cannot guarantee changes will be possible.</p>

            <h3>2. Restaurant Reservations</h3>
            <p>For table reservations at our restaurant, we request a cancellation notice of at least 4 hours. For parties of 6 or more, a 24-hour notice is required. Failure to cancel within these timeframes may result in a nominal fee being charged to your room.</p>
            
            <h2>General Policies</h2>
            <h3>How to Cancel</h3>
            <p>To cancel your room reservation, please use the link in your confirmation email, manage your booking through your account on our website, or contact our reservations team directly at <a href="tel:1234567890">(123) 456-7890</a>.</p>

            <h3>Contact Us</h3>
            <p>If you have any questions about this Cancellation Policy, please contact us at <a href="mailto:reservations@madhuram.com">reservations@madhuram.com</a>.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
