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
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export default function ServiceRequestPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const serviceRequestsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(
            collection(firestore, 'serviceRequests'),
            orderBy('requestDate', 'desc')
          )
        : null,
    [firestore]
  );
  
  const usersQuery = useMemoFirebase(() => {
      return firestore ? collection(firestore, 'users') : null;
  }, [firestore]);


  const {
    data: serviceRequests,
    isLoading: isLoadingServiceRequests,
  } = useCollection<ServiceRequest>(serviceRequestsQuery);
  const { data: users, isLoading: isLoadingUsers } = useCollection<User>(usersQuery);

  const getUserInfo = (userId: string) => {
    return users?.find(u => u.id === userId);
  }

  const handleStatusChange = (request: ServiceRequest, newStatus: string) => {
    if (!firestore || !request.id) return;
    const docRef = doc(firestore, 'serviceRequests', request.id);
    updateDocumentNonBlocking(docRef, { status: newStatus });

    const user = getUserInfo(request.userId);
    if (user) {
        const notificationRef = doc(collection(firestore, 'notifications'));
        const notificationData = {
            id: notificationRef.id,
            userId: request.userId,
            message: `Your service request for '${request.requestType}' is now ${newStatus}.`,
            isRead: false,
            createdAt: new Date().toISOString(),
            link: '/account/service-requests'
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
            description: `${user.firstName}'s request is now ${newStatus}.`
        })
    }
  };
  
  const isLoading = isLoadingServiceRequests || isLoadingUsers;

  return (
     <Card>
      <CardHeader>
        <CardTitle>Service Requests</CardTitle>
        <CardDescription>
          Manage all incoming service requests from guests.
        </CardDescription>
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
                <TableHead>Room</TableHead>
                <TableHead>Request Type</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {serviceRequests && serviceRequests.map((request) => {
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
                    <TableCell>
                      <Badge variant="outline">{request.requestType}</Badge>
                    </TableCell>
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
                  </TableRow>
                )
              })}
              {!isLoading && serviceRequests?.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center p-8 text-muted-foreground">
                          No service requests have been made yet.
                      </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

    