'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, setDoc } from 'firebase/firestore';
import type { ServiceRequest, User } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Skeleton } from '@/components/ui/skeleton';
import { format, startOfDay, endOfDay, isWithinInterval } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { DollarSign, ShoppingBag, Clock, CheckCircle, Flame, Calendar as CalendarIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import type { DateRange } from 'react-day-picker';

export default function FoodOrdersPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState<'All' | 'Pending' | 'In Progress' | 'Completed'>('All');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfDay(new Date()),
    to: endOfDay(new Date()),
  });

  const foodOrdersQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, 'foodOrders'),
            orderBy('requestDate', 'desc')
          )
        : null,
    [firestore]
  );
  
  const usersQuery = useMemoFirebase(() => {
      return firestore ? collection(firestore, 'users') : null;
  }, [firestore]);


  const { data: allFoodOrders, isLoading: isLoadingFoodOrders } = useCollection<ServiceRequest>(foodOrdersQuery);
  const { data: users, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);
  
  const filteredByDateOrders = useMemo(() => {
    if (!allFoodOrders) return [];
    if (!dateRange?.from) return allFoodOrders;
    
    const end = dateRange.to || dateRange.from;
    const interval = { start: startOfDay(dateRange.from), end: endOfDay(end) };
    return allFoodOrders.filter(order => isWithinInterval(new Date(order.requestDate), interval));
  }, [allFoodOrders, dateRange]);

  const filteredFoodOrders = useMemo(() => {
    if (filterStatus === 'All') {
      return filteredByDateOrders;
    }
    return filteredByDateOrders.filter(order => order.status === filterStatus);
  }, [filteredByDateOrders, filterStatus]);


  const getUserInfo = (userId: string) => {
    return users?.find(u => u.id === userId);
  }

  const handleStatusChange = (request: ServiceRequest, newStatus: string) => {
    if (!firestore || !request.id) return;
    const docRef = doc(firestore, 'foodOrders', request.id);
    updateDocumentNonBlocking(docRef, { status: newStatus });
    
    const user = getUserInfo(request.userId);
    if (user) {
        const notificationRef = doc(collection(firestore, 'notifications'));
        const notificationData = {
            id: notificationRef.id,
            userId: request.userId,
            message: `Your food order is now ${newStatus}.`,
            isRead: false,
            createdAt: new Date().toISOString(),
            link: '/account/food-orders'
        };

        setDoc(notificationRef, notificationData).catch(error => {
          errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
              path: notificationRef.path,
              operation: 'create',
              requestResourceData: notificationData,
            })
          );
        });

        toast({
            title: "Status Updated & Notified",
            description: `${user.firstName}'s order is now ${newStatus}.`
        })
    }
  };
  
  const isLoading = isLoadingFoodOrders || isLoadingUsers;

  const { totalRevenue, totalOrders, pendingOrders, inProgressOrders, completedOrders } = useMemo(() => {
    if (!filteredByDateOrders) {
      return { totalRevenue: 0, totalOrders: 0, pendingOrders: 0, inProgressOrders: 0, completedOrders: 0 };
    }
    const revenue = filteredByDateOrders.filter(o => o.status === 'Completed' && o.totalPrice).reduce((acc, order) => acc + (order.totalPrice || 0), 0);
    const pending = filteredByDateOrders.filter(o => o.status === 'Pending').length;
    const inProgress = filteredByDateOrders.filter(o => o.status === 'In Progress').length;
    const completed = filteredByDateOrders.filter(o => o.status === 'Completed').length;

    return {
      totalRevenue: revenue,
      totalOrders: filteredByDateOrders.length,
      pendingOrders: pending,
      inProgressOrders: inProgress,
      completedOrders: completed,
    };
  }, [filteredByDateOrders]);

  return (
    <div className="space-y-6">
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-3/4" /> : 
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">in period</p>
              </div>
            }
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/4" /> : 
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-bold">+{totalOrders}</div>
                <p className="text-xs text-muted-foreground">in period</p>
              </div>
            }
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{pendingOrders}</div>}
            <p className="text-xs text-muted-foreground">Awaiting action</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{inProgressOrders}</div>}
            <p className="text-xs text-muted-foreground">Being prepared</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Orders</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/4" /> : <div className="text-2xl font-bold">{completedOrders}</div>}
            <p className="text-xs text-muted-foreground">Successfully fulfilled</p>
          </CardContent>
        </Card>
      </div>
     <Card>
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex-grow">
          <CardTitle>Food Orders</CardTitle>
          <CardDescription>
            Manage all incoming food orders from guests and visitors.
          </CardDescription>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2">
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
                        numberOfMonths={1}
                    />
                </PopoverContent>
            </Popover>
            <div className="flex items-center gap-2">
                {(['All', 'Pending', 'In Progress', 'Completed'] as const).map((status) => (
                    <Button
                        key={status}
                        variant={filterStatus === status ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterStatus(status)}
                        className="h-9"
                    >
                        {status}
                        {status === 'Pending' && pendingOrders > 0 && <Badge className="ml-2">{pendingOrders}</Badge>}
                        {status === 'In Progress' && inProgressOrders > 0 && <Badge className="ml-2">{inProgressOrders}</Badge>}
                    </Button>
                ))}
            </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}
        {!isLoading && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Guest</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFoodOrders && filteredFoodOrders.map((request) => {
                const user = getUserInfo(request.userId);
                return (
                    <TableRow key={request.id}>
                        <TableCell>
                            {format(new Date(request.requestDate), 'PPpp')}
                        </TableCell>
                        <TableCell>
                            <div className="font-medium">{user ? `${user.firstName} ${user.lastName}` : 'Guest'}</div>
                            <div className="text-sm text-muted-foreground">{user?.email}</div>
                        </TableCell>
                        <TableCell>{request.roomId}</TableCell>
                        <TableCell>{request.requestDetails}</TableCell>
                        <TableCell>
                        <Select
                            value={request.status}
                            onValueChange={(newStatus) =>
                            handleStatusChange(request, newStatus)
                            }
                        >
                            <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Set Status" />
                            </SelectTrigger>
                            <SelectContent>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          {request.totalPrice ? `₹${request.totalPrice.toFixed(2)}` : 'N/A'}
                        </TableCell>
                    </TableRow>
                )
              })}
              {!isLoading && filteredFoodOrders?.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center p-8 text-muted-foreground">
                          No {filterStatus !== 'All' ? filterStatus.toLowerCase() : ''} food orders found for the selected date range.
                      </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
    </div>
  );
}

    