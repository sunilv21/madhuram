

'use client';

import Link from 'next/link'
import {
  GalleryHorizontal,
  Home,
  Hotel,
  MessageSquare,
  Users,
  ConciergeBell,
  Utensils,
  Coffee,
  CalendarDays,
  FileText,
  Landmark,
} from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { UserNav } from '@/components/user-nav'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase'
import { useEffect, useState } from 'react'
import { collection, doc, query, where } from 'firebase/firestore'
import type { User, Reservation, ServiceRequest } from '@/lib/types'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<User>(userDocRef);

  // Queries for new items
  const newReservationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const today = new Date().toISOString();
    return query(
        collection(firestore, 'reservations'),
        where('checkInDate', '>=', today)
    );
  }, [firestore]);

  const newFoodOrdersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'foodOrders'),
        where('status', '==', 'Pending')
    );
  }, [firestore]);

  const newServiceRequestsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'serviceRequests'),
        where('status', '==', 'Pending')
    );
  }, [firestore]);

  const { data: newReservations, isLoading: isLoadingReservations } = useCollection<Reservation>(newReservationsQuery);
  const { data: newFoodOrders, isLoading: isLoadingFoodOrders } = useCollection<ServiceRequest>(newFoodOrdersQuery);
  const { data: newServiceRequests, isLoading: isLoadingServiceRequests } = useCollection<ServiceRequest>(newServiceRequestsQuery);


  const isLoading = isUserLoading || isProfileLoading || isLoadingReservations || isLoadingFoodOrders || isLoadingServiceRequests;
  const isAdmin = userProfile?.isAdmin === true;

  useEffect(() => {
    // Wait until all loading is done
    if (isLoading) {
      return;
    }

    // If loading is finished and there's no user, redirect to login
    if (!user) {
      router.replace('/login');
      return;
    }

    // If the user profile is loaded and they are not an admin, redirect home
    if (userProfile && !userProfile.isAdmin) {
      router.replace('/');
    }
    
  }, [user, userProfile, isLoading, router]);


  // While checking, render a loading screen to prevent content flash.
  if (isLoading || !isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Image
          src="/loader.png"
          alt="Loading..."
          width={160}
          height={160}
          className="animate-pulse"
          priority
        />
      </div>
    );
  }
  
  const upcomingReservationsCount = newReservations?.filter(r => new Date(r.checkInDate) >= new Date()).length || 0;

  // If all checks pass, render the admin layout with its children.
  const navItems = [
    { href: '/admin', icon: Home, label: 'Dashboard' },
    { href: '/admin/reservations', icon: FileText, label: 'Reservations', notificationCount: upcomingReservationsCount > 0 },
    { href: '/admin/rooms', icon: Hotel, label: 'Room Management' },
    { href: '/admin/menu', icon: Coffee, label: 'Menu Management' },
    { href: '/admin/events', icon: CalendarDays, label: 'Events Management' },
    { href: '/admin/food-orders', icon: Utensils, label: 'Food Orders', notificationCount: newFoodOrders && newFoodOrders.length > 0},
    { href: '/admin/service-requests', icon: ConciergeBell, label: 'Service Requests', notificationCount: newServiceRequests && newServiceRequests.length > 0 },
    { href: '/admin/users', icon: Users, label: 'User Management' },
    { href: '/admin/staff', icon: Users, label: 'Staff Management' },
    { href: '/admin/gallery', icon: GalleryHorizontal, label: 'Image Gallery' },
    { href: '/admin/attractions', icon: Landmark, label: 'Attractions' },
    { href: '/admin/messaging', icon: MessageSquare, label: 'Smart Messaging' },
  ]

  return (
    <div className="grid h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Sidebar */}
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-headline font-semibold">
              <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
              <span>Madhuram</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map(({ href, icon: Icon, label, notificationCount }) => (
                <Link
                  key={label}
                  href={href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    pathname === href ? 'bg-muted text-primary' : ''
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                   {notificationCount && (
                    <span className="ml-auto flex h-3 w-3 rounded-full bg-primary animate-pulse" />
                  )}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-4">
            <Card>
              <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle>Need Help?</CardTitle>
                <CardDescription>
                  Contact support for any questions or issues with the admin panel.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                <Button size="sm" className="w-full">
                  Contact Support
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col max-h-screen">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 shrink-0">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Hotel className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <nav className="grid gap-2 text-lg font-medium">
                <Link href="/" className="flex items-center gap-2 text-lg font-semibold mb-4">
                  <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
                  <span>Madhuram</span>
                </Link>
                {navItems.map(({ href, icon: Icon, label, notificationCount }) => (
                  <Link
                    key={label}
                    href={href}
                    className={cn(
                      'mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground',
                      pathname.startsWith(href)
                        ? 'bg-muted text-foreground'
                        : ''
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                     {notificationCount && (
                        <span className="ml-auto flex h-3 w-3 rounded-full bg-primary animate-pulse" />
                    )}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1" />
          <UserNav />
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="flex flex-col gap-4 lg:gap-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
