'use client';

import {
    Activity,
    ArrowUpRight,
    DollarSign,
    Users,
  } from "lucide-react"
  import Link from "next/link"
  
  import { Button } from "@/components/ui/button"
  import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
  import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
  import { format } from 'date-fns';
  import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
  import { collection, query, orderBy, limit } from 'firebase/firestore';
  import type { Reservation, User } from "@/lib/types";
  import { Skeleton } from "@/components/ui/skeleton";
  
  export function AdminDashboard() {
    const firestore = useFirestore();

    const reservationsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'reservations'), orderBy('reservationDate', 'desc'));
    }, [firestore]);

    const recentReservationsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'reservations'), orderBy('reservationDate', 'desc'), limit(5));
    }, [firestore]);

    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'users');
    }, [firestore]);

    const { data: allReservations, isLoading: isLoadingReservations } = useCollection<Reservation>(reservationsQuery);
    const { data: recentReservations, isLoading: isLoadingRecent } = useCollection<Reservation>(recentReservationsQuery);
    const { data: allUsers, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);

    const isLoading = isLoadingReservations || isLoadingRecent || isLoadingUsers;

    const totalRevenue = allReservations?.reduce((acc, res) => acc + res.totalPrice, 0) || 0;
    const totalReservations = allReservations?.length || 0;
    const totalUsers = allUsers?.filter(u => !u.isAdmin).length || 0;
  
    return (
        <div className="flex flex-1 flex-col gap-4 md:gap-8">
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Revenue
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-3/4"/> : <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>}
                  <p className="text-xs text-muted-foreground">
                    Based on all reservations.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Reservations
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                {isLoading ? <Skeleton className="h-8 w-1/4"/> : <div className="text-2xl font-bold">+{totalReservations}</div>}
                  <p className="text-xs text-muted-foreground">
                    All-time reservations.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Guests</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                {isLoading ? <Skeleton className="h-8 w-1/4"/> : <div className="text-2xl font-bold">+{totalUsers}</div>}
                  <p className="text-xs text-muted-foreground">
                    Total registered users.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Occupancy</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">--%</div>
                  <p className="text-xs text-muted-foreground">
                    Calculation not implemented.
                  </p>
                </CardContent>
              </Card>
            </div>
            <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader className="flex flex-row items-center">
                  <div className="grid gap-2">
                    <CardTitle>Recent Reservations</CardTitle>
                    <CardDescription>
                      Showing the latest 5 reservations made.
                    </CardDescription>
                  </div>
                  <Button asChild size="sm" className="ml-auto gap-1">
                    <Link href="/admin/reservations">
                      View All
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>
                          Check-in Date
                        </TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && Array.from({length: 5}).map((_, i) => (
                             <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-16 float-right"/></TableCell>
                            </TableRow>
                        ))}
                        {recentReservations?.map(reservation => {
                            const user = allUsers?.find(u => u.id === reservation.userId);
                            return (
                                <TableRow key={reservation.id}>
                                    <TableCell>
                                    <div className="font-medium">{user ? `${user.firstName} ${user.lastName}` : 'Guest'}</div>
                                    <div className="text-sm text-muted-foreground">
                                        {user?.email}
                                    </div>
                                    </TableCell>
                                    <TableCell>
                                    {format(new Date(reservation.checkInDate), "PPP")}
                                    </TableCell>
                                    <TableCell className="text-right">${reservation.totalPrice.toFixed(2)}</TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
      )
  }
  