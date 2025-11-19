'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCollection, useFirestore, useMemoFirebase, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore'; 
import type { ServiceRequest, Reservation, Room } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Image from 'next/image';

const serviceRequestSchema = z.object({
  requestType: z.string({
    required_error: 'Please select a service type.',
  }),
  requestDetails: z.string().min(1, 'Please provide details for your request.').max(500),
  roomId: z.string().optional(), // Room is now optional
});

type ServiceRequestFormValues = z.infer<typeof serviceRequestSchema>;

export default function ServiceRequestPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<ServiceRequestFormValues>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
        requestDetails: '',
    },
    mode: 'onChange',
  });

  const userRequestsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, 'serviceRequests'),
        where('userId', '==', user.uid)
    );
  }, [firestore, user]);

  const { data: userRequests, isLoading: isLoadingRequests } = useCollection<ServiceRequest>(userRequestsQuery);
  
  const sortedUserRequests = useMemo(() => {
    if (!userRequests) return [];
    return [...userRequests].sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
  }, [userRequests]);


  const reservationsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'reservations'),
      where('userId', '==', user.uid)
    );
  }, [firestore, user]);

  const roomsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'rooms');
  }, [firestore]);

  const { data: reservations, isLoading: isLoadingReservations } = useCollection<Reservation>(reservationsQuery);
  const { data: rooms, isLoading: isLoadingRooms } = useCollection<Room>(roomsQuery);

  const activeRooms = useMemo(() => {
    if (!reservations || !rooms) return [];
    const now = new Date();
    return reservations
      .filter(res => {
        const checkIn = new Date(res.checkInDate);
        const checkOut = new Date(res.checkOutDate);
        return now >= checkIn && now <= checkOut;
      })
      .map(res => rooms.find(room => room.id === res.roomId))
      .filter((room): room is Room => !!room);
  }, [reservations, rooms]);

  async function onSubmit(data: ServiceRequestFormValues) {
    if (!firestore || !user) {
        toast({
            title: 'Error',
            description: 'You must be logged in to make a request.',
            variant: 'destructive'
        });
        return;
    }
    
    const room = activeRooms.find(r => r.id === data.roomId);
    
    const isFoodOrder = data.requestType === 'Food Order';
    
    const newRequestData = {
        userId: user.uid,
        roomId: room ? room.roomNumber : 'N/A', // Store room number or 'N/A'
        requestType: data.requestType,
        requestDetails: data.requestDetails,
        requestDate: new Date().toISOString(),
        status: 'Pending' as const,
    };

    const targetCollection = isFoodOrder ? 'foodOrders' : 'serviceRequests';

    try {
        await addDocumentNonBlocking(collection(firestore, targetCollection), newRequestData);
        toast({
          title: 'Request Submitted',
          description: `Your ${isFoodOrder ? 'food order' : 'service request'} has been sent.`,
        });
        form.reset();
    } catch(e) {
         toast({
            title: 'Error',
            description: 'There was a problem submitting your request.',
            variant: 'destructive'
        });
    }
  }

  const isLoading = isUserLoading || isLoadingRequests || isLoadingReservations || isLoadingRooms;

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Request a Service</CardTitle>
          <CardDescription>
            Need something for your room? Let us know how we can help.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="requestType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Service Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a service..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Room Cleaning">Room Cleaning</SelectItem>
                        <SelectItem value="Laundry">Laundry Service</SelectItem>
                        <SelectItem value="Food Order">Food Order</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the type of service you require. Food orders can be placed even if you do not have an active stay.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="roomId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room (Optional)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={activeRooms.length === 0}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={activeRooms.length === 0 ? "You have no active stays" : "Select your room..."} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeRooms.map(room => (
                          <SelectItem key={room.id} value={room.id}>
                            {room.roomType} ({room.roomNumber})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select a room if this request is for a specific room from an active stay.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="requestDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Request Details</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'I would like to order a club sandwich and fries.' or 'Could I get fresh towels please?'"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Please provide as much detail as possible.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting || isLoading}>
                {form.formState.isSubmitting && <Image src="/loader.png" alt="Loading..." width={16} height={16} className="mr-2 animate-pulse" />}
                Submit Request
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium">My Recent Service Requests</h3>
          <p className="text-sm text-muted-foreground">
            Here is a list of your recent non-food service requests.
          </p>
        </div>
        <Separator />
        <Card>
          <CardContent className="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoadingRequests ? (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center">
                                <div className="flex justify-center p-8">
                                    <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : sortedUserRequests && sortedUserRequests.length > 0 ? (
                        sortedUserRequests.map(req => (
                            <TableRow key={req.id}>
                                <TableCell>{format(new Date(req.requestDate), 'PP p')}</TableCell>
                                <TableCell>{req.requestType}</TableCell>
                                <TableCell className="max-w-[200px] truncate">{req.requestDetails}</TableCell>
                                <TableCell>
                                    <Badge variant={req.status === 'Completed' ? 'secondary' : req.status === 'In Progress' ? 'outline' : 'default'}>
                                        {req.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                            You have no recent service requests.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
