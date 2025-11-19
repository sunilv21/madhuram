'use client';

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import { Download } from "lucide-react"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import type { Reservation, Room } from "@/lib/types"
import Image from "next/image"
import Link from "next/link";
import { useMemo } from "react";

export default function AccountReservationsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const reservationsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        // The orderBy clause requires a composite index in Firestore.
        // For simplicity, we remove it and sort on the client.
        return query(
            collection(firestore, 'reservations'),
            where('userId', '==', user.uid)
        );
    }, [firestore, user]);

    const roomsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'rooms');
    }, [firestore]);

    const { data: userReservations, isLoading: isLoadingReservations } = useCollection<Reservation>(reservationsQuery);
    const { data: rooms, isLoading: isLoadingRooms } = useCollection<Room>(roomsQuery);

    const sortedReservations = useMemo(() => {
        if (!userReservations) return [];
        return [...userReservations].sort((a, b) => new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime());
    }, [userReservations]);
    
    const getRoomName = (roomId: string) => {
        const room = rooms?.find(r => r.id === roomId);
        return room?.roomType || 'Unknown Room';
    };

    const getStatus = (checkIn: string, checkOut: string): 'Upcoming' | 'Active' | 'Completed' => {
        const now = new Date();
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        if (now > checkOutDate) return 'Completed';
        if (now >= checkInDate && now <= checkOutDate) return 'Active';
        return 'Upcoming';
    }

    const isLoading = isLoadingReservations || isLoadingRooms;


    return (
        <Card>
            <CardHeader>
                <CardTitle>My Reservations</CardTitle>
                <CardDescription>Here is a list of your past and upcoming stays.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Room</TableHead>
                            <TableHead>Check-in</TableHead>
                            <TableHead>Check-out</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Invoice</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center">
                                    <div className="flex justify-center p-8">
                                        <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : sortedReservations && sortedReservations.length > 0 ? (
                            sortedReservations.map(reservation => {
                                const status = getStatus(reservation.checkInDate, reservation.checkOutDate);
                                return (
                                    <TableRow key={reservation.id}>
                                        <TableCell className="font-medium">{getRoomName(reservation.roomId)}</TableCell>
                                        <TableCell>{format(new Date(reservation.checkInDate), "PP")}</TableCell>
                                        <TableCell>{format(new Date(reservation.checkOutDate), "PP")}</TableCell>
                                        <TableCell>
                                            <Badge variant={status === 'Active' ? 'default' : 'secondary'}>
                                                {status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="outline" size="icon" disabled={status !== 'Completed'}>
                                                <Link href={`/invoice/${reservation.id}`} target="_blank">
                                                    <Download className="h-4 w-4" />
                                                    <span className="sr-only">Download Invoice</span>
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                You have no reservations yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
