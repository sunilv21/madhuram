'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore'; 
import type { ServiceRequest } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Image from 'next/image';
import { useMemo } from 'react';
import { Separator } from '@/components/ui/separator';

export default function FoodOrdersPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userFoodOrdersQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
        collection(firestore, 'foodOrders'),
        where('userId', '==', user.uid)
    );
  }, [firestore, user?.uid]);

  const { data: foodOrders, isLoading: isLoadingOrders } = useCollection<ServiceRequest>(userFoodOrdersQuery);

  const sortedFoodOrders = useMemo(() => {
    if (!foodOrders) return [];
    return [...foodOrders].sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
  }, [foodOrders]);

  const isLoading = isUserLoading || isLoadingOrders;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Food Orders</CardTitle>
          <CardDescription>
            Here is a history of your in-room dining and restaurant orders.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="flex justify-center p-8">
                    <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
                </div>
            ) : sortedFoodOrders && sortedFoodOrders.length > 0 ? (
                <div className="space-y-4">
                    {sortedFoodOrders.map(req => (
                        <Card key={req.id}>
                            <CardContent className="p-4">
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                                    <div>
                                        <p className="font-semibold">{req.requestDetails}</p>
                                        <p className="text-sm text-muted-foreground">
                                            Ordered on {format(new Date(req.requestDate), 'PP p')}
                                        </p>
                                    </div>
                                    <Badge variant={req.status === 'Completed' ? 'secondary' : req.status === 'In Progress' ? 'outline' : 'default'} className="w-fit">
                                        {req.status}
                                    </Badge>
                                </div>
                            </CardContent>
                            {req.totalPrice && (
                                <>
                                <Separator />
                                <CardFooter className="p-4 flex justify-end">
                                    <p className="text-sm font-bold">Total: ₹{req.totalPrice.toFixed(2)}</p>
                                </CardFooter>
                                </>
                            )}
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="h-24 text-center flex flex-col items-center justify-center text-muted-foreground">
                   <p> You have not placed any food orders.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
