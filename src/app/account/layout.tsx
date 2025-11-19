'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Image from 'next/image';
import { useUser } from '@/firebase';
import { Separator } from '@/components/ui/separator';
import { AccountNav } from './account-nav';

const sidebarNavItems = [
  {
    title: 'Profile',
    href: '/account',
  },
  {
    title: 'Reservations',
    href: '/account/reservations',
  },
  {
    title: 'Service Requests',
    href: '/account/service-requests',
  },
  {
    title: 'Food Orders',
    href: '/account/food-orders',
  },
  {
    title: 'Password',
    href: '/account/password',
  },
];

interface AccountLayoutProps {
  children: React.ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps) {
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Image src="/loader.png" alt="Loading..." width={1920} height={1080} className="animate-pulse" priority />
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto p-4 md:p-8 lg:p-12">
        <div className="space-y-6">
          <div className="space-y-0.5">
            <h2 className="text-2xl font-bold tracking-tight">My Account</h2>
            <p className="text-muted-foreground">
              Manage your account settings, reservations, and view your order history.
            </p>
          </div>
          <Separator className="my-6" />
          <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
            <aside className="-mx-4 lg:w-1/5">
              <AccountNav items={sidebarNavItems} />
            </aside>
            <div className="flex-1 lg:max-w-4xl">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}
