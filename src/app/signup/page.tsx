'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, sendEmailVerification } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SignupPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) {
        toast({
            title: 'Error',
            description: 'Firebase not initialized. Please try again later.',
            variant: 'destructive',
        });
        return;
    }
    
    setIsLoading(true);

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Send email verification
        await sendEmailVerification(user);

        const userDocRef = doc(firestore, 'users', user.uid);
        const [firstName, ...lastName] = fullName.split(' ');
        
        // This only creates the user document. A backend process is required to set the admin claim.
        const isAdminUser = email === 'admin@madhuramsweets.in';

        await setDoc(userDocRef, {
            id: user.uid,
            firstName: firstName || '',
            lastName: lastName.join(' ') || '',
            email: user.email,
            phoneNumber: phoneNumber,
            isAdmin: isAdminUser, // Set isAdmin flag directly in firestore
        }, { merge: true });

        toast({
            title: 'Account Created!',
            description: "We've sent a verification link to your email. Please check your inbox and spam folder.",
        });

        // Redirect to a page that informs the admin to get their claim set, or regular users to the homepage.
        if (isAdminUser) {
          router.push('/verify-email');
        } else {
          router.push('/');
        }

    } catch (error: any) {
        console.error("Signup Error:", error);
        toast({
            title: 'Signup Failed',
            description: error.message || 'An unknown error occurred.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (!auth || !firestore) {
      toast({ title: 'Error', description: 'Auth service not available.', variant: 'destructive' });
      return;
    }
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userDocRef = doc(firestore, 'users', user.uid);
      const docSnap = await getDoc(userDocRef);
  
      if (!docSnap.exists()) {
        const [firstName, ...lastName] = user.displayName?.split(' ') || ['', ''];
        await setDoc(userDocRef, {
          id: user.uid,
          firstName: firstName,
          lastName: lastName.join(' '),
          email: user.email,
          phoneNumber: user.phoneNumber || '',
          isAdmin: false, // isAdmin claim is set via a backend process
        }, { merge: true });
      }
  
      toast({
        title: 'Sign Up Successful!',
        description: "You've been successfully signed up with Google.",
      });
  
      router.push('/');
  
    } catch (error: any) {
      toast({
        title: 'Google Sign-Up Failed',
        description: error.message || 'Could not sign up with Google. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 left-8">
        <Link href="/" className="flex items-center gap-2 font-headline text-lg font-semibold">
          <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
          <span className="hidden sm:inline-block">Madhuram</span>
        </Link>
      </div>
      <Card className="w-full max-w-sm">
        <form onSubmit={handleSignUp}>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Sign Up</CardTitle>
          <CardDescription>Enter your information to create an account.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
           <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignUp} disabled={isLoading || isGoogleLoading}>
             {isGoogleLoading ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="mr-2 animate-pulse" /> : <Image src="/google-logo.svg" alt="Google" width={16} height={16} className="mr-2" />}
              Continue with Google
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
          <div className="grid gap-2">
            <Label htmlFor="full-name">Full name</Label>
            <Input id="full-name" placeholder="Jane Doe" required value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={isLoading || isGoogleLoading}/>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading || isGoogleLoading}/>
          </div>
           <div className="grid gap-2">
            <Label htmlFor="phone-number">Phone number</Label>
            <Input id="phone-number" type="tel" placeholder="+1 234 567 8900" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} disabled={isLoading || isGoogleLoading}/>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading || isGoogleLoading}/>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
                <span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>
              </Button>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
            {isLoading ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="mr-2 animate-pulse" /> : 'Create an account'}
          </Button>
          <div className="text-center text-sm">
            Already have an account?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardFooter>
        </form>
      </Card>
    </div>
  );
}
