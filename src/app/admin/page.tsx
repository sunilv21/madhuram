
'use client';

import {
    ArrowUpRight,
    DollarSign,
    Users,
    Utensils,
    FileText,
    Calendar as CalendarIcon,
    ConciergeBell,
    Hotel,
  } from "lucide-react"
  import Link from "next/link"
  import { useState, useMemo } from "react";
  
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
  import { Badge } from "@/components/ui/badge"
  import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
  import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
  import { collection, query, orderBy, limit } from 'firebase/firestore';
  import type { Reservation, User, ServiceRequest } from "@/lib/types";
  import { Skeleton } from "@/components/ui/skeleton";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
  import { Calendar } from "@/components/ui/calendar";
  import { DateRange } from "react-day-picker";
  import { cn } from "@/lib/utils";
  
  export default function AdminDashboard() {
    const firestore = useFirestore();
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
      from: startOfMonth(new Date()),
      to: endOfMonth(new Date()),
    });

    // --- QUERIES FOR DATE-FILTERED STATS ---
    const reservationsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'reservations'), orderBy('reservationDate', 'desc'));
    }, [firestore]);
    
    const foodOrdersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'foodOrders'), orderBy('requestDate', 'desc'));
    }, [firestore]);

    // --- QUERIES FOR RECENT ACTIVITY ---
    const recentReservationsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'reservations'), orderBy('reservationDate', 'desc'), limit(5));
    }, [firestore]);

    const recentFoodOrdersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'foodOrders'), orderBy('requestDate', 'desc'), limit(10));
    }, [firestore]);
    
    const recentServiceRequestsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'serviceRequests'), orderBy('requestDate', 'desc'), limit(5));
    }, [firestore]);
    
    // --- QUERY FOR ALL USERS ---
    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'users');
    }, [firestore]);

    // --- HOOKS ---
    const { data: allReservations, isLoading: isLoadingReservations } = useCollection<Reservation>(reservationsQuery);
    const { data: allFoodOrders, isLoading: isLoadingFoodOrders } = useCollection<ServiceRequest>(foodOrdersQuery);
    const { data: recentReservations, isLoading: isLoadingRecentReservations } = useCollection<Reservation>(recentReservationsQuery);
    const { data: recentFoodOrders, isLoading: isLoadingRecentFoodOrders } = useCollection<ServiceRequest>(recentFoodOrdersQuery);
    const { data: recentServiceRequests, isLoading: isLoadingRecentServiceRequests } = useCollection<ServiceRequest>(recentServiceRequestsQuery);
    const { data: allUsers, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);

    const isLoading = isLoadingReservations || isLoadingFoodOrders || isLoadingRecentReservations || isLoadingRecentFoodOrders || isLoadingRecentServiceRequests || isLoadingUsers;

    // --- DATA PROCESSING ---
    const filteredData = useMemo(() => {
        if (!dateRange?.from) {
            return {
                reservations: allReservations || [],
                foodOrders: allFoodOrders || []
            };
        }
        const interval = { start: dateRange.from, end: dateRange.to || dateRange.from };
        const reservations = allReservations?.filter(r => isWithinInterval(new Date(r.reservationDate), interval)) || [];
        const foodOrders = allFoodOrders?.filter(o => isWithinInterval(new Date(o.requestDate), interval)) || [];
        return { reservations, foodOrders };
    }, [allReservations, allFoodOrders, dateRange]);


    const totalReservationRevenue = filteredData.reservations.reduce((acc, res) => acc + res.totalPrice, 0);
    const totalFoodRevenue = filteredData.foodOrders.reduce((acc, order) => acc + (order.totalPrice || 0), 0);
    const totalRevenue = totalReservationRevenue + totalFoodRevenue;
    const totalReservations = filteredData.reservations.length;
    const totalFoodOrders = filteredData.foodOrders.length;
    const totalUsers = allUsers?.filter(u => !u.isAdmin).length || 0;
  
    const getUserName = (userId: string) => {
        const user = allUsers?.find(u => u.id === userId);
        return user ? `${user.firstName} ${user.lastName}` : 'Guest';
    }

    return (
        <div className="flex flex-1 flex-col gap-4 md:gap-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <h1 className="font-headline text-2xl font-bold">Dashboard</h1>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                                "w-full md:w-[300px] justify-start text-left font-normal",
                                !dateRange && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateRange?.from ? (
                                dateRange.to ? (
                                    <>
                                        {format(dateRange.from, "LLL dd, y")} -{" "}
                                        {format(dateRange.to, "LLL dd, y")}
                                    </>
                                ) : (
                                    format(dateRange.from, "LLL dd, y")
                                )
                            ) : (
                                <span>Pick a date</span>
                            )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={dateRange?.from}
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={2}
                        />
                    </PopoverContent>
                </Popover>
            </div>
             <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Revenue
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoading ? <Skeleton className="h-8 w-3/4"/> : 
                    <div className="flex items-baseline gap-2">
                      <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
                    </div>
                  }
                   <p className="text-xs text-muted-foreground">in period</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Reservation Revenue
                  </CardTitle>
                  <Hotel className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                {isLoading ? <Skeleton className="h-8 w-3/4"/> : 
                  <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold">₹{totalReservationRevenue.toFixed(2)}</div>
                  </div>
                }
                <p className="text-xs text-muted-foreground">from {totalReservations} reservations</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Food Revenue</CardTitle>
                  <Utensils className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                {isLoading ? <Skeleton className="h-8 w-3/4"/> : 
                  <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold">₹{totalFoodRevenue.toFixed(2)}</div>
                  </div>
                }
                 <p className="text-xs text-muted-foreground">from {totalFoodOrders} orders</p>
                </CardContent>
              </Card>
               <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">New Guests</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                    {isLoadingUsers ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">+{totalUsers}</div>}
                    <p className="text-xs text-muted-foreground">
                        Total registered non-admin users.
                    </p>
                    </CardContent>
              </Card>
            </div>
            <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
              <Card>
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
                        {isLoadingRecentReservations || isLoadingUsers ? Array.from({length: 5}).map((_, i) => (
                             <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-16 float-right"/></TableCell>
                            </TableRow>
                        )) : recentReservations?.map(reservation => (
                            <TableRow key={reservation.id}>
                                <TableCell>
                                <div className="font-medium">{getUserName(reservation.userId)}</div>
                                </TableCell>
                                <TableCell>
                                {format(new Date(reservation.checkInDate), "PPP")}
                                </TableCell>
                                <TableCell className="text-right">₹{reservation.totalPrice.toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center">
                  <div className="grid gap-2">
                    <CardTitle>Recent Food Orders</CardTitle>
                    <CardDescription>
                      Showing the latest 10 food orders.
                    </CardDescription>
                  </div>
                  <Button asChild size="sm" className="ml-auto gap-1">
                    <Link href="/admin/food-orders">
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
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoadingRecentFoodOrders || isLoadingUsers ? Array.from({length: 5}).map((_, i) => (
                             <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                <TableCell><Skeleton className="h-5 w-20"/></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-16 float-right"/></TableCell>
                            </TableRow>
                        )) : recentFoodOrders?.slice(0,5).map(order => (
                            <TableRow key={order.id}>
                                <TableCell>
                                  <div className="font-medium">{getUserName(order.userId)}</div>
                                </TableCell>
                                 <TableCell>
                                  <Badge variant={order.status === 'Completed' ? 'secondary' : order.status === 'In Progress' ? 'outline' : 'default'}>
                                    {order.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">₹{order.totalPrice?.toFixed(2) || '0.00'}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center">
                        <div className="grid gap-2">
                            <CardTitle>Recent Service Requests</CardTitle>
                            <CardDescription>
                            Showing the latest 5 service requests.
                            </CardDescription>
                        </div>
                        <Button asChild size="sm" className="ml-auto gap-1">
                            <Link href="/admin/service-requests">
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
                            <TableHead>Type</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoadingRecentServiceRequests || isLoadingUsers ? Array.from({length: 5}).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                    <TableCell><Skeleton className="h-5 w-24"/></TableCell>
                                    <TableCell><Skeleton className="h-5 w-20"/></TableCell>
                                </TableRow>
                            )) : recentServiceRequests?.map(request => (
                                <TableRow key={request.id}>
                                    <TableCell>
                                        <div className="font-medium">{getUserName(request.userId)}</div>
                                    </TableCell>
                                    <TableCell>
                                        {request.requestType}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={request.status === 'Completed' ? 'secondary' : request.status === 'In Progress' ? 'outline' : 'default'}>{request.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    </CardContent>
                </Card>
            </div>
          </div>
      )
  }
  

    