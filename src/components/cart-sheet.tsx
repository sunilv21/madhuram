

'use client';

import { useState, useMemo } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { MenuItem, Reservation, Room, ServiceRequest } from '@/lib/types';
import Image from 'next/image';
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import Link from 'next/link';
import { Input } from './ui/input';
import { Label } from './ui/label';

export type CartItem = MenuItem & { quantity: number };

interface CartSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cartItems: CartItem[];
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
}

export function CartSheet({ open, onOpenChange, cartItems, setCartItems }: CartSheetProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
  const [tableNumber, setTableNumber] = useState('');
  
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

  const { data: reservations } = useCollection<Reservation>(reservationsQuery);
  const { data: rooms } = useCollection<Room>(roomsQuery);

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

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const updateQuantity = (itemId: string, amount: number) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === itemId
          ? { ...item, quantity: Math.max(0, item.quantity + amount) }
          : item
      ).filter(item => item.quantity > 0)
    );
  };

  const handlePlaceOrder = async () => {
    if (!firestore || !user) {
      toast({ title: "Error", description: "You must be logged in to place an order.", variant: "destructive" });
      return;
    }

    if (activeRooms.length > 0 && !selectedRoomId) {
        toast({ title: "Room Required", description: "Please select your room for delivery.", variant: "destructive" });
        return;
    }
    
    if (activeRooms.length === 0 && !tableNumber) {
        toast({ title: "Table Number Required", description: "Please enter your table number.", variant: "destructive" });
        return;
    }

    setIsSubmitting(true);
    const room = rooms?.find(r => r.id === selectedRoomId);

    const orderDetails = cartItems.map(item => `${item.quantity}x ${item.name}`).join(', ');
    
    let locationInfo = '';
    if (room) {
        locationInfo = `Room ${room.roomNumber}`;
    } else if (tableNumber) {
        locationInfo = `Table ${tableNumber}`;
    } else {
        locationInfo = 'Pickup';
    }


    const newRequest: Omit<ServiceRequest, 'id'> = {
      userId: user.uid,
      roomId: locationInfo,
      requestType: 'Food Order',
      requestDetails: orderDetails,
      requestDate: new Date().toISOString(),
      status: 'Pending',
      totalPrice: total,
    };

    const requestCollection = collection(firestore, 'foodOrders');
    await addDocumentNonBlocking(requestCollection, newRequest);

    setIsSubmitting(false);
    setIsCheckoutOpen(false);
    onOpenChange(false);
    setCartItems([]);
    setTableNumber('');
    toast({
      title: 'Order Placed!',
      description: room ? 'Your food order has been sent to room service.' : `Your order for Table #${tableNumber} has been received.`,
    });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="flex w-full flex-col pr-0 sm:max-w-lg">
          <SheetHeader className="px-6 pt-6">
            <SheetTitle className="text-2xl">My Order</SheetTitle>
          </SheetHeader>
          
          {cartItems.length > 0 ? (
            <>
              <ScrollArea className="flex-1 my-4">
                <div className="flex flex-col gap-6 px-6">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {item.imageUrl ? (
                          <Image src={item.imageUrl} alt={item.name} width={64} height={64} className="rounded-md object-cover" />
                        ) : (
                          <div className="h-16 w-16 rounded-md bg-muted flex items-center justify-center">
                            <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">₹{item.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, -1)}>
                          {item.quantity === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                        </Button>
                        <span className="w-8 text-center font-bold">{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, 1)}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <Separator />
              <SheetFooter className="p-6 bg-background">
                <div className="w-full space-y-4">
                    <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span>₹{total.toFixed(2)}</span>
                    </div>
                    <Button className="w-full" size="lg" onClick={() => setIsCheckoutOpen(true)} disabled={cartItems.length === 0}>
                        Proceed to Checkout
                    </Button>
                </div>
              </SheetFooter>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center p-6">
              <ShoppingCart className="h-16 w-16 text-muted-foreground/30" />
              <p className="font-semibold text-lg">Your cart is empty</p>
              <p className="text-sm text-muted-foreground">Add items from the menu to get started.</p>
            </div>
          )}
        </SheetContent>
      </Sheet>
      
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent>
            {!user ? (
                <>
                    <DialogHeader>
                        <DialogTitle>Please Log In</DialogTitle>
                        <DialogDescription>
                            You need to be logged in to place an order.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button asChild className="w-full">
                            <Link href="/login">Login or Sign Up</Link>
                        </Button>
                    </DialogFooter>
                </>
            ) : (
                <>
                    <DialogHeader>
                        <DialogTitle>Confirm Your Order</DialogTitle>
                        <DialogDescription>
                          Total: <strong>₹{total.toFixed(2)}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    {activeRooms.length > 0 ? (
                      <div className="py-4 space-y-2">
                          <Label>Deliver to Room</Label>
                          <Select onValueChange={setSelectedRoomId} value={selectedRoomId}>
                              <SelectTrigger>
                                  <SelectValue placeholder="Select your room..." />
                              </SelectTrigger>
                              <SelectContent>
                                  {activeRooms.map(room => (
                                      <SelectItem key={room.id} value={room.id}>
                                          {room.roomType} ({room.roomNumber})
                                      </SelectItem>
                                  ))}
                              </SelectContent>
                          </Select>
                      </div>
                    ) : (
                       <div className="py-4 space-y-2">
                           <Label htmlFor="table-number">Table Number</Label>
                           <Input id="table-number" placeholder="Enter your table number" value={tableNumber} onChange={e => setTableNumber(e.target.value)} />
                       </div>
                    )}
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsCheckoutOpen(false)}>Cancel</Button>
                        <Button onClick={handlePlaceOrder} disabled={(activeRooms.length > 0 && !selectedRoomId) || (activeRooms.length === 0 && !tableNumber) || isSubmitting}>
                            {isSubmitting && <Image src="/loader.png" alt="Placing order..." width={16} height={16} className="mr-2 animate-pulse" />}
                            Place Order
                        </Button>
                    </DialogFooter>
                </>
            )}
        </DialogContent>
      </Dialog>
    </>
  );
}
