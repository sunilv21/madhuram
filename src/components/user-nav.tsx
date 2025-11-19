
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import type { User as UserType } from '@/lib/types';
import { Badge } from './ui/badge';
import { LayoutDashboard, LifeBuoy, FileText, Shield, LogOut, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export function UserNav() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserType>(userProfileRef);

  // State to hold the user's custom claims
  const [claims, setClaims] = useState<any>(null);

  useEffect(() => {
    const getClaims = async () => {
        if (user) {
            const idTokenResult = await user.getIdTokenResult();
            setClaims(idTokenResult.claims);
        }
    };
    getClaims();
  }, [user]);
  
  const handleLogout = () => {
    if(auth) {
      signOut(auth);
      router.push('/login');
    }
  };

  const handleRefreshPermissions = async () => {
    if (!user) return;
    try {
        await user.getIdToken(true); // Force refresh the token
        const idTokenResult = await user.getIdTokenResult();
        setClaims(idTokenResult.claims);
        toast({
            title: "Permissions Refreshed",
            description: "Your roles and permissions have been updated.",
        });
        // Optionally, force a page reload to ensure all components re-render with new context
        window.location.reload();
    } catch (error) {
        toast({
            title: "Refresh Failed",
            description: "Could not refresh permissions. Please try again.",
            variant: "destructive"
        });
    }
  };
  
  const isLoading = isUserLoading || isProfileLoading;
  const isAdmin = claims?.isAdmin === true;
  const staffRole = claims?.staffRole;


  if (isLoading) {
    return <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />;
  }

  if (!user) {
    return (
      <Button asChild>
        <Link href="/login">Login / Sign Up</Link>
      </Button>
    );
  }

  const userImage = user.photoURL || `https://picsum.photos/seed/${user.uid}/100/100`;
  const userFallback = user.displayName ? user.displayName.split(' ').map((n) => n[0]).join('') : user.email?.charAt(0).toUpperCase() || 'U';
  const userName = userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : (user.displayName || user.email);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={userImage} alt={`@${userName}`} data-ai-hint="person portrait" />
            <AvatarFallback>{userFallback}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{userName}</p>
            {user.email && <p className="text-xs leading-none text-muted-foreground">{user.email}</p>}
             {isAdmin && <Badge variant="destructive" className="mt-2 w-fit">Admin</Badge>}
             {staffRole && <Badge variant="secondary" className="mt-2 w-fit">{staffRole}</Badge>}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {isAdmin ? (
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </DropdownMenuItem>
          ) : staffRole ? (
             <DropdownMenuItem asChild>
                <Link href="/staff-dashboard">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Staff Dashboard
                </Link>
             </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem asChild>
                <Link href="/account">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/account/reservations">Reservations</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/account/service-requests">Service Requests</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/account/food-orders">Food Orders</Link>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
            <DropdownMenuItem asChild>
                <Link href="/help">
                    <LifeBuoy className="mr-2 h-4 w-4" />
                    <span>Help & Support</span>
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link href="/privacy-policy">
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Privacy Policy</span>
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link href="/cancellation-policy">
                    <FileText className="mr-2 h-4 w-4" />
                    <span>Cancellation Policy</span>
                </Link>
            </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {(isAdmin || staffRole) && (
            <>
            <DropdownMenuItem onClick={handleRefreshPermissions}>
                <RefreshCw className="mr-2 h-4 w-4" />
                <span>Refresh Permissions</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            </>
        )}
        <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
