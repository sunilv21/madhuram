
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { sendEmailVerification } from 'firebase/auth';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function VerifyEmailPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    // Wait until loading is finished before making any routing decisions
    if (isUserLoading) {
      return;
    }

    // If there's no user, they shouldn't be here
    if (!user) {
      router.replace('/login');
      return;
    }
    
    // If the user is loaded and their email is verified, redirect them
    if (user.emailVerified) {
      router.replace('/admin');
    }

  }, [user, isUserLoading, router]);

  const handleResendVerification = async () => {
    if (!user) {
        toast({ title: "Not Logged In", description: "You must be logged in to resend a verification email.", variant: "destructive"});
        return;
    }
    setIsSending(true);
    try {
        await sendEmailVerification(user);
        toast({ title: "Email Sent", description: "A new verification link has been sent. Please check your inbox and spam folder."});
    } catch (error: any) {
        toast({ title: "Error", description: "Failed to resend verification email. Please try again in a few minutes.", variant: "destructive"});
    } finally {
        setIsSending(false);
    }
  };
  
  // Show a loader while we determine the user's state or if they are already verified and redirecting
  if (isUserLoading || !user || user.emailVerified) {
     return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
      </div>
    );
  }

  // Only show the page content if the user is loaded, not verified, and not being redirected
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <div className="absolute top-8 left-8">
            <Link href="/" className="flex items-center gap-2 font-headline text-lg font-semibold">
            <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
            <span>Madhuram</span>
            </Link>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Check Your Inbox</CardTitle>
          <CardDescription>
            We've sent a verification link to <strong>{user.email}</strong>. Please click the link to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
            <p className="text-muted-foreground text-sm">
                Didn't receive it? Check your spam folder or click below to resend.
            </p>
        </CardContent>
        <CardFooter className="flex-col gap-4">
          <Button onClick={handleResendVerification} disabled={isSending} className="w-full">
            {isSending ? <Image src="/loader.png" alt="Sending..." width={16} height={16} className="mr-2 animate-pulse" /> : "Resend Verification Email"}
          </Button>
          <Button variant="ghost" onClick={() => auth && auth.signOut()}>Log Out</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
