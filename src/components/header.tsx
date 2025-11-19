
'use client';

import Link from 'next/link';
import { UserNav } from './user-nav';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from './ui/sheet';
import { Button } from './ui/button';
import { Menu, Hotel, Bell, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, orderBy, doc } from 'firebase/firestore';
import type { Notification } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';

function NotificationsBell() {
    const { user } = useUser();
    const firestore = useFirestore();
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const notificationsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'notifications'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: notifications } = useCollection<Notification>(notificationsQuery);
    
    const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

    const handleMarkAsRead = (notificationId: string) => {
        if (!firestore) return;
        const notifRef = doc(firestore, 'notifications', notificationId);
        updateDocumentNonBlocking(notifRef, { isRead: true });
    };
    
    const handleMarkAllAsRead = () => {
        if (!firestore || !notifications) return;
        notifications.forEach(n => {
            if (!n.isRead) {
                const notifRef = doc(firestore, 'notifications', n.id);
                updateDocumentNonBlocking(notifRef, { isRead: true });
            }
        });
    }

    if (!user) return null;

    return (
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">{unreadCount}</span>
                    )}
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[380px] p-0">
                <div className="flex items-center justify-between p-4 border-b">
                    <p className="font-semibold">Notifications</p>
                    {unreadCount > 0 && <Button variant="link" size="sm" className="p-0 h-auto" onClick={handleMarkAllAsRead}>Mark all as read</Button>}
                </div>
                <ScrollArea className="h-[400px]">
                    {notifications && notifications.length > 0 ? (
                        notifications.map(n => (
                             <div key={n.id} className={cn("p-4 border-b", !n.isRead && "bg-accent/50")}>
                                <Link href={n.link || '#'} className="block" onClick={() => handleMarkAsRead(n.id)}>
                                    <div className="flex items-start gap-3">
                                       {!n.isRead && <Badge className="w-2 h-2 p-0 rounded-full bg-primary mt-1.5"></Badge>}
                                       <div className={cn("flex-1", n.isRead && "ml-4")}>
                                            <p className="text-sm text-foreground">{n.message}</p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))
                    ) : (
                        <div className="text-center text-muted-foreground p-8">
                            You have no notifications.
                        </div>
                    )}
                </ScrollArea>
            </PopoverContent>
        </Popover>
    )
}

export function Header() {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/rooms', label: 'Rooms' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/events', label: 'Events' },
    { href: '/menu', label: 'Menu' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur md:px-6">
      <Link href="/" className="flex items-center gap-2 font-headline text-lg font-semibold">
        <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
        <span className="hidden sm:inline-block">Madhuram</span>
      </Link>
      
      {/* Desktop Navigation */}
      <nav className="hidden flex-1 flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:justify-center md:gap-5 md:text-sm lg:gap-6">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn('transition-colors hover:text-foreground',
              pathname === item.href ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <NotificationsBell />
        <UserNav />
        {/* Mobile Navigation */}
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 md:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <nav className="grid gap-6 text-lg font-medium">
              <Link href="/" className="flex items-center gap-2 text-lg font-semibold" onClick={() => setIsSheetOpen(false)}>
                <Image src="/logo.png" alt="Madhuram Logo" width={32} height={32} />
                <span className="sr-only">Madhuram</span>
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSheetOpen(false)}
                  className={cn('hover:text-foreground',
                    pathname === item.href ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
