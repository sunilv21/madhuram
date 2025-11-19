'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, initiatePasswordReset } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Hotel, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordReset = async () => {
    if (!auth || !email) {
        toast({
            title: 'Email Required',
            description: 'Please enter your email address.',
            variant: 'destructive',
        });
        return;
    };

    setIsLoading(true);

    try {
        await initiatePasswordReset(auth, email);
        toast({
            title: 'Password Reset Email Sent',
            description: 'If an account exists, a reset link has been sent. Please check your inbox and spam folder.',
        });
        router.push('/login');
    } catch (error: any) {
        toast({
            title: 'Error Sending Email',
            description: 'Could not send password reset email. Please try again later.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 left-8">
        <Link href="/" className="flex items-center gap-2 font-headline text-lg font-semibold">
          <Image src="/logo.png" alt="Madhuram Logo" width={24} height={24} />
          <span>Madhuram</span>
        </Link>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Forgot Password</CardTitle>
          <CardDescription>
            Enter your email and we&apos;ll send you a link to reset your password.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handlePasswordReset} disabled={isLoading}>
            {isLoading && <Image src="/loader.png" alt="Loading..." width={16} height={16} className="mr-2 animate-pulse" />}
            Send Reset Link
          </Button>
          <div className="text-center text-sm">
            Remember your password?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
