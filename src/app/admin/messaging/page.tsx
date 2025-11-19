'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { User } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { MessagingClient } from "./messaging-client";
import Image from 'next/image';

export default function SmartMessagingPage() {
    const firestore = useFirestore();
    const usersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
    const { data: users, isLoading } = useCollection<User>(usersQuery);

    return (
        <div>
            <div className="mb-6">
                <h1 className="font-headline text-3xl font-bold">Smart Messaging Tool</h1>
                <p className="text-muted-foreground">
                    Generate and schedule personalized push notifications for your guests.
                </p>
            </div>
            {isLoading && (
                <div className="flex justify-center items-center h-64">
                    <Image src="/loader.png" alt="Loading users..." width={32} height={32} className="animate-pulse" />
                </div>
            )}
            {users && <MessagingClient users={users} />}
            {!users && !isLoading && (
                <div className="flex justify-center items-center h-64 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground">No users found.</p>
                </div>
            )}
        </div>
    )
}
