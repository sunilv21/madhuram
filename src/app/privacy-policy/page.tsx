
import { Header } from '@/components/header';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container prose prose-lg mx-auto max-w-4xl px-4 md:px-6">
            <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Privacy Policy</h1>
            <p className="lead">Last updated: {new Date().toLocaleDateString()}</p>
            
            <h2>1. Introduction</h2>
            <p>Welcome to Madhuram. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services.</p>

            <h2>2. Information We Collect</h2>
            <p>We may collect personal information such as your name, email address, phone number, and payment information when you make a reservation or sign up for our services. We also collect non-personal information, such as browser type and pages visited, to improve our services.</p>

            <h2>3. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Process your reservations and payments.</li>
              <li>Communicate with you about your stay.</li>
              <li>Improve our website and services.</li>
              <li>Send you marketing communications, if you opt-in.</li>
            </ul>

            <h2>4. Information Sharing</h2>
            <p>We do not sell, trade, or otherwise transfer to outside parties your Personally Identifiable Information unless we provide users with advance notice. This does not include website hosting partners and other parties who assist us in operating our website, conducting our business, or serving our users, so long as those parties agree to keep this information confidential.</p>
            
            <h2>5. Security of Your Information</h2>
            <p>We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.</p>

            <h2>6. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@madhuram.com">privacy@madhuram.com</a>.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
