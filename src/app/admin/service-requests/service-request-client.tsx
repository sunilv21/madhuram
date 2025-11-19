'use client';

import { useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { ServiceRequest } from '@/lib/types';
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

export function ServiceRequestClient() {
  const firestore = useFirestore();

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

  const {
    data: serviceRequests,
    isLoading: isLoadingServiceRequests,
  } = useCollection<ServiceRequest>(serviceRequestsQuery);

  const {
      data: foodOrders,
      isLoading: isLoadingFoodOrders,
  } = useCollection<ServiceRequest>(foodOrdersQuery);
  
  const allRequests = useMemo(() => {
    const combined = [...(serviceRequests || []), ...(foodOrders || [])];
    return combined.sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
  }, [serviceRequests, foodOrders]);

  const isLoading = isLoadingServiceRequests || isLoadingFoodOrders;

  const handleStatusChange = (request: ServiceRequest, newStatus: string) => {
    if (!firestore || !request.id) return;

    const collectionName = request.requestType === 'Food Order' ? 'foodOrders' : 'serviceRequests';
    const docRef = doc(firestore, collectionName, request.id);
    updateDocumentNonBlocking(docRef, { status: newStatus });
  };

  return (
    <div>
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
              <TableHead>Room</TableHead>
              <TableHead>Request Type</TableHead>
              <TableHead>Details</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allRequests.map((request) => (
              <TableRow key={request.id}>
                <TableCell>
                  {format(new Date(request.requestDate), 'PPpp')}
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
            ))}
             {!isLoading && allRequests?.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center p-8 text-muted-foreground">
                        No service requests have been made yet.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
