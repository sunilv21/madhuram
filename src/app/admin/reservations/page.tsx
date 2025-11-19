'use client';

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format, differenceInCalendarDays, startOfMonth, endOfMonth, isWithinInterval, startOfDay, endOfDay } from "date-fns"
import { FileText, PlusCircle, Calendar as CalendarIcon, Users, DollarSign } from "lucide-react"
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import type { Reservation, Room, User } from "@/lib/types"
import Image from "next/image"
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from 'zod'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { useState, useEffect, useMemo } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import type { DateRange } from "react-day-picker"
import { Skeleton } from "@/components/ui/skeleton"

const reservationSchema = z.object({
  userId: z.string({ required_error: 'Please select a user.' }),
  roomId: z.string({ required_error: 'Please select a room.' }),
  dateRange: z.object({
    from: z.date({ required_error: 'Check-in date is required.' }),
    to: z.date({ required_error: 'Check-out date is required.' }),
  }),
  numberOfGuests: z.coerce.number().min(1, 'At least one guest is required.'),
});

type ReservationFormValues = z.infer<typeof reservationSchema>;


function NewReservationDialog({ rooms, users, open, setOpen }: { rooms: Room[], users: User[], open: boolean, setOpen: (open: boolean) => void }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [totalPrice, setTotalPrice] = useState(0);

    const form = useForm<ReservationFormValues>({
        resolver: zodResolver(reservationSchema),
        defaultValues: { numberOfGuests: 1 },
    });

    const selectedRoomId = form.watch('roomId');
    const dateRange = form.watch('dateRange');
    const selectedRoom = rooms?.find(r => r.id === selectedRoomId);

    useEffect(() => {
        if (dateRange?.from && dateRange?.to && selectedRoom) {
            const numberOfNights = differenceInCalendarDays(dateRange.to, dateRange.from);
            if (numberOfNights > 0) {
                setTotalPrice(numberOfNights * selectedRoom.pricePerNight);
            } else {
                setTotalPrice(0);
            }
        } else {
            setTotalPrice(0);
        }
    }, [dateRange, selectedRoom]);

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
            setTotalPrice(0);
        }
        setOpen(open);
    }

    const onSubmit = async (data: ReservationFormValues) => {
        if (!firestore || !data.dateRange.from || !data.dateRange.to) return;
        
        const newReservation: Omit<Reservation, 'id'> = {
            userId: data.userId,
            roomId: data.roomId,
            checkInDate: data.dateRange.from.toISOString(),
            checkOutDate: data.dateRange.to.toISOString(),
            numberOfGuests: data.numberOfGuests,
            totalPrice: totalPrice,
            reservationDate: new Date().toISOString(),
        };

        try {
            await addDocumentNonBlocking(collection(firestore, 'reservations'), newReservation);
            toast({ title: "Reservation Created", description: "The new reservation has been successfully added." });
            handleOpenChange(false);
        } catch (error) {
            toast({ title: "Error", description: "Failed to create reservation.", variant: "destructive" });
        }
    };

    const nonAdminUsers = users?.filter(u => !u.isAdmin);

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create New Reservation</DialogTitle>
                    <DialogDescription>Fill in the details to create a new reservation for a guest.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                         <FormField control={form.control} name="userId" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Guest</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a guest..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {nonAdminUsers?.map(user => (
                                            <SelectItem key={user.id} value={user.id}>
                                                {user.firstName} {user.lastName} ({user.email})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <FormField control={form.control} name="roomId" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Room</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a room..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {rooms?.map(room => (
                                            <SelectItem key={room.id} value={room.id}>
                                                Room {room.roomNumber} ({room.roomType}) - Capacity: {room.capacity}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <FormField control={form.control} name="dateRange" render={({ field }) => (
                             <FormItem className="flex flex-col">
                                <FormLabel>Check-in / Check-out</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button id="date" variant={"outline"} className={cn("justify-start text-left font-normal", !field.value?.from && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {field.value?.from ? (field.value.to ? (<>{format(field.value.from, "LLL dd, y")} - {format(field.value.to, "LLL dd, y")}</>) : (format(field.value.from, "LLL dd, y"))) : (<span>Pick a date range</span>)}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar initialFocus mode="range" defaultMonth={field.value?.from} selected={field.value} onSelect={field.onChange} numberOfMonths={2} disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))} />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                             </FormItem>
                        )} />
                        
                        <FormField control={form.control} name="numberOfGuests" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Number of Guests</FormLabel>
                                <FormControl><Input type="number" min="1" max={selectedRoom?.capacity || 1} {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        
                        {totalPrice > 0 && (
                            <div className="space-y-1 rounded-lg border bg-muted/50 p-3">
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total Price:</span>
                                    <span>₹{totalPrice.toFixed(2)}</span>
                                </div>
                            </div>
                        )}

                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Image src="/loader.png" alt="loading..." width={16} height={16} className="animate-pulse mr-2" />}
                                Create Reservation
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export default function AdminReservationsPage() {
    const firestore = useFirestore();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: startOfMonth(new Date()),
        to: endOfMonth(new Date()),
    });

    const reservationsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'reservations'),
            orderBy('checkInDate', 'desc')
        );
    }, [firestore]);

    const roomsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'rooms');
    }, [firestore]);

    const usersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'users');
    }, [firestore]);

    const { data: allReservations, isLoading: isLoadingReservations } = useCollection<Reservation>(reservationsQuery);
    const { data: rooms, isLoading: isLoadingRooms } = useCollection<Room>(roomsQuery);
    const { data: users, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);
    
    const filteredReservations = useMemo(() => {
        if (!allReservations) return [];
        if (!dateRange?.from) return allReservations;
        const end = dateRange.to || dateRange.from;
        const interval = { start: startOfDay(dateRange.from), end: endOfDay(end) };
        return allReservations.filter(r => isWithinInterval(new Date(r.checkInDate), interval));
    }, [allReservations, dateRange]);

    const { totalRevenue, uniqueGuests } = useMemo(() => {
        if (!filteredReservations) return { totalRevenue: 0, uniqueGuests: 0 };
        const revenue = filteredReservations.reduce((acc, res) => acc + res.totalPrice, 0);
        const guests = new Set(filteredReservations.map(res => res.userId)).size;
        return { totalRevenue: revenue, uniqueGuests: guests };
    }, [filteredReservations]);
    
    const getRoomName = (roomId: string) => {
        const room = rooms?.find(r => r.id === roomId);
        return room?.roomType || 'Unknown Room';
    };

    const getUserInfo = (userId: string) => {
        return users?.find(u => u.id === userId);
    }

    const getStatus = (checkIn: string, checkOut: string): 'Upcoming' | 'Active' | 'Completed' => {
        const now = new Date();
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        if (now > checkOutDate) return 'Completed';
        if (now >= checkInDate && now <= checkOutDate) return 'Active';
        return 'Upcoming';
    }

    const isLoading = isLoadingReservations || isLoadingRooms || isLoadingUsers;

    return (
        <>
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? <Skeleton className="h-8 w-3/4"/> : 
                            <div className="flex items-baseline gap-2">
                                <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
                                <p className="text-xs text-muted-foreground">in period</p>
                            </div>
                        }
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Reservations</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? <Skeleton className="h-8 w-1/4"/> : 
                            <div className="flex items-baseline gap-2">
                                <div className="text-2xl font-bold">+{filteredReservations.length}</div>
                                <p className="text-xs text-muted-foreground">in period</p>
                            </div>
                        }
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unique Guests</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {isLoading ? <Skeleton className="h-8 w-1/4"/> : 
                            <div className="flex items-baseline gap-2">
                                <div className="text-2xl font-bold">+{uniqueGuests}</div>
                                <p className="text-xs text-muted-foreground">in period</p>
                            </div>
                        }
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <CardTitle>All Reservations</CardTitle>
                        <CardDescription>Here is a list of all guest reservations.</CardDescription>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    id="date"
                                    variant={"outline"}
                                    className={cn(
                                        "w-full sm:w-[260px] justify-start text-left font-normal",
                                        !dateRange && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dateRange?.from ? (
                                        dateRange.to ? (
                                            <>
                                                {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                                            </>
                                        ) : (
                                            format(dateRange.from, "LLL dd, y")
                                        )
                                    ) : (
                                        <span>Pick a date range</span>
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
                        <Button size="sm" className="gap-1 h-10" onClick={() => setIsDialogOpen(true)}>
                            <PlusCircle className="h-4 w-4" />
                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            New Reservation
                            </span>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Guest</TableHead>
                                <TableHead>Room</TableHead>
                                <TableHead>Dates</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                 <TableHead className="text-right">Invoice</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({length: 5}).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={6} className="text-center p-4">
                                            <Image src="/loader.png" alt="Loading..." width={24} height={24} className="animate-pulse mx-auto" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : filteredReservations && filteredReservations.length > 0 ? (
                                filteredReservations.map(reservation => {
                                    const status = getStatus(reservation.checkInDate, reservation.checkOutDate);
                                    const user = getUserInfo(reservation.userId);
                                    return (
                                        <TableRow key={reservation.id}>
                                            <TableCell>
                                                <div className="font-medium">{user ? `${user.firstName} ${user.lastName}` : 'Guest'}</div>
                                                <div className="text-sm text-muted-foreground">{user?.email}</div>
                                            </TableCell>
                                            <TableCell className="font-medium">{getRoomName(reservation.roomId)}</TableCell>
                                            <TableCell>{format(new Date(reservation.checkInDate), "PP")} to {format(new Date(reservation.checkOutDate), "PP")}</TableCell>
                                            <TableCell>
                                                <Badge variant={status === 'Active' ? 'default' : 'secondary'}>
                                                    {status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{reservation.totalPrice.toFixed(2)}</TableCell>
                                            <TableCell className="text-right">
                                                <Button asChild variant="outline" size="icon">
                                                    <Link href={`/invoice/${reservation.id}`} target="_blank">
                                                        <FileText className="h-4 w-4" />
                                                        <span className="sr-only">View Invoice</span>
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    No reservations found for the selected date range.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        {rooms && users && <NewReservationDialog rooms={rooms} users={users} open={isDialogOpen} setOpen={setIsDialogOpen} />}
        </>
    )
}
