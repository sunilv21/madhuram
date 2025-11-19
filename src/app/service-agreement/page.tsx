
import { Header } from '@/components/header';

export default function ServiceAgreementPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container prose prose-lg mx-auto max-w-4xl px-4 md:px-6">
            <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Terms of Service</h1>
            <p className="lead">Last updated: {new Date().toLocaleDateString()}</p>
            
            <h2>1. Agreement to Terms</h2>
            <p>By accessing our website (the "Service"), creating an account, or using our services, you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of the terms, you may not access the Service. These Terms apply to all visitors, users, and others who wish to access or use the Service.</p>

            <h2>2. User Accounts</h2>
            <p>When you create an account with us, you guarantee that you are above the age of 18 and that the information you provide us is accurate, complete, and current at all times. You are responsible for maintaining the confidentiality of your account and password, and you agree to accept responsibility for all activities that occur under your account.</p>

            <h2>3. Reservations, Payment, and Taxes</h2>
            <p>All reservations are subject to availability and are not confirmed until you receive a confirmation notice from us. A valid credit card is required to secure a reservation. Unless you have booked a pre-paid or non-refundable rate, payment is typically processed upon check-in. All rates are subject to applicable taxes and fees, which will be detailed during the booking process.</p>

            <h2>4. Guest Conduct and Responsibilities</h2>
            <p>All guests are expected to conduct themselves in a respectful manner and to comply with all hotel policies. Any damage to hotel property will be charged to the guest's account. The hotel is a smoke-free environment; a significant cleaning fee will be assessed for any violation of this policy. The hotel reserves the right to refuse service or evict any guest who is disruptive, destructive, or violates hotel policies, without a refund.</p>

            <h2>5. Intellectual Property</h2>
            <p>The Service and its original content, features, and functionality are and will remain the exclusive property of Madhuram and its licensors. Our trademarks may not be used in connection with any product or service without the prior written consent of Madhuram.</p>

            <h2>6. Limitation of Liability</h2>
            <p>The hotel is not responsible for any lost, stolen, or damaged personal belongings. In no event shall Madhuram, nor its directors, employees, partners, or agents, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, or other intangible losses, resulting from your access to or use of the Service.</p>

            <h2>7. Governing Law</h2>
            <p>These Terms shall be governed and construed in accordance with the laws of the jurisdiction in which the hotel is located, without regard to its conflict of law provisions.</p>

            <h2>8. Changes to Terms</h2>
            <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days' notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.</p>
            
            <h2>9. Contact Us</h2>
            <p>If you have any questions about these Terms, please contact us at <a href="mailto:legal@madhuram.com">legal@madhuram.com</a>.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
