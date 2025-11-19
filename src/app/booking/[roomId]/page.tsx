
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useDoc, useFirestore, useUser, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { Room, Reservation } from '@/lib/types';
import { Header } from '@/components/header';
import Image from 'next/image';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CalendarIcon, Users, Bed, Check, IndianRupee, PartyPopper } from 'lucide-react';
import { format, differenceInCalendarDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { DateRange } from 'react-day-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

const BREAKFAST_PRICE_PER_PERSON = 500;
const DINNER_PRICE_PER_PERSON = 1000;

export default function BookingPage() {
  const { roomId } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const roomRef = useMemoFirebase(() => {
    if (!firestore || !roomId) return null;
    return doc(firestore, 'rooms', roomId as string);
  }, [firestore, roomId]);

  const { data: room, isLoading: isRoomLoading } = useDoc<Room>(roomRef);

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [includeBreakfast, setIncludeBreakfast] = useState(false);
  const [includeDinner, setIncludeDinner] = useState(false);

  const [totalPrice, setTotalPrice] = useState(0);
  const [roomPrice, setRoomPrice] = useState(0);
  const [breakfastPrice, setBreakfastPrice] = useState(0);
  const [dinnerPrice, setDinnerPrice] = useState(0);
  
  const [isBooking, setIsBooking] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);


  useEffect(() => {
    if (room?.imageUrls && room.imageUrls.length > 0 && !selectedImage) {
      setSelectedImage(room.imageUrls[0]);
    }
  }, [room, selectedImage]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (dateRange?.from && dateRange?.to && room && numberOfGuests > 0) {
      const numberOfNights = differenceInCalendarDays(dateRange.to, dateRange.from);
      if (numberOfNights > 0) {
        const currentRoomPrice = numberOfNights * room.pricePerNight;
        const currentBreakfastPrice = includeBreakfast ? numberOfNights * numberOfGuests * BREAKFAST_PRICE_PER_PERSON : 0;
        const currentDinnerPrice = includeDinner ? numberOfNights * numberOfGuests * DINNER_PRICE_PER_PERSON : 0;
        
        setRoomPrice(currentRoomPrice);
        setBreakfastPrice(currentBreakfastPrice);
        setDinnerPrice(currentDinnerPrice);
        setTotalPrice(currentRoomPrice + currentBreakfastPrice + currentDinnerPrice);

      } else {
        setRoomPrice(0);
        setBreakfastPrice(0);
        setDinnerPrice(0);
        setTotalPrice(0);
      }
    } else {
      setRoomPrice(0);
      setBreakfastPrice(0);
      setDinnerPrice(0);
      setTotalPrice(0);
    }
  }, [dateRange, room, numberOfGuests, includeBreakfast, includeDinner]);
  
  useEffect(() => {
    if (dateRange?.from && dateRange?.to) {
      setIsCalendarOpen(false);
    }
  }, [dateRange]);

  const handleBooking = async () => {
    if (!user || !room || !dateRange?.from || !dateRange?.to) {
      toast({
        title: 'Incomplete Information',
        description: 'Please select dates and ensure all details are correct.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsBooking(true);

    const reservationData: Omit<Reservation, 'id'> = {
      userId: user.uid,
      roomId: room.id,
      checkInDate: dateRange.from.toISOString(),
      checkOutDate: dateRange.to.toISOString(),
      numberOfGuests: Number(numberOfGuests),
      totalPrice: totalPrice,
      reservationDate: new Date().toISOString(),
      breakfastIncluded: includeBreakfast,
      dinnerIncluded: includeDinner,
    };

    const reservationsCollection = collection(firestore, 'reservations');
    try {   
        await addDocumentNonBlocking(reservationsCollection, reservationData);
        setIsConfirmationOpen(true);
    } catch (error) {
        console.error("Booking error:", error);
        toast({
            title: 'Booking Failed',
            description: 'Something went wrong. Please try again.',
            variant: 'destructive'
        });
    } finally {
        setIsBooking(false);
    }
  };
  
  const isLoading = isRoomLoading || isUserLoading;
  const numberOfNights = dateRange?.from && dateRange?.to ? differenceInCalendarDays(dateRange.to, dateRange.from) : 0;

  return (
    <>
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 container py-12">
        {isLoading && <BookingSkeleton />}
        {!isLoading && !room && (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold">Room not found</h2>
                <p className="text-muted-foreground">The room you are looking for does not exist or is no longer available.</p>
                <Button asChild className="mt-4"><Link href="/rooms">Back to Rooms</Link></Button>
            </div>
        )}
        {room && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <div>
                  <h1 className="font-headline text-4xl font-bold">{room.roomType}</h1>
                  <div className="flex items-center gap-6 text-muted-foreground mt-2">
                      <div className="flex items-center gap-2"><Users className="h-5 w-5" /> Up to {room.capacity} Guests</div>
                      <div className="flex items-center gap-2"><Bed className="h-5 w-5" /> {room.roomType} Bed</div>
                      <div className="flex items-center gap-2"><IndianRupee className="h-5 w-5" /> {room.pricePerNight.toFixed(2)} / night</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl">
                      {selectedImage ? (
                          <Image
                              src={selectedImage}
                              alt={room.roomType}
                              fill
                              className="object-cover"
                          />
                      ) : <Skeleton className="w-full h-full" /> }
                  </div>
                  {room.imageUrls && room.imageUrls.length > 1 && (
                      <div className="grid grid-cols-5 gap-2">
                          {room.imageUrls.map((url, index) => (
                              <button key={index} onClick={() => setSelectedImage(url)} className={cn("relative aspect-video rounded-md overflow-hidden ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring", selectedImage === url && "ring-2 ring-primary")}>
                                  <Image
                                      src={url}
                                      alt={`${room.roomType} thumbnail ${index + 1}`}
                                      fill
                                      className="object-cover"
                                  />
                                   <div className={cn("absolute inset-0 bg-black/30 transition-opacity", selectedImage === url ? "opacity-0" : "opacity-100 hover:opacity-50")} />
                              </button>
                          ))}
                      </div>
                  )}
                </div>

                <div className="mt-6">
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Amenities</h3>
                    <ul className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-muted-foreground">
                        {room.amenities.map(amenity => <li key={amenity} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />{amenity}</li>)}
                    </ul>
                </div>
            </div>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Book Your Stay</CardTitle>
                  <CardDescription>Select your dates and confirm your reservation.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6">
                    <div className="grid gap-2">
                        <Label>Check-in / Check-out</Label>
                        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className={cn(
                                    "w-full justify-start text-left font-normal",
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
                                    <span>Pick a date range</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={dateRange?.from}
                                selected={dateRange}
                                onSelect={setDateRange}
                                numberOfMonths={2}
                                disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                            />
                        </PopoverContent>
                    </Popover>
                  </div>
                  <div className="grid gap-2">
                      <Label htmlFor="guests">Number of Guests</Label>
                      <Input 
                        id="guests" 
                        type="number"
                        min="1"
                        max={room.capacity}
                        value={numberOfGuests}
                        onChange={e => setNumberOfGuests(Math.min(room.capacity, Number(e.target.value)))}
                      />
                  </div>
                   <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox id="breakfast" checked={includeBreakfast} onCheckedChange={(checked) => setIncludeBreakfast(Boolean(checked))} />
                            <label
                                htmlFor="breakfast"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Include Breakfast (₹{BREAKFAST_PRICE_PER_PERSON}/person/night)
                            </label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox id="dinner" checked={includeDinner} onCheckedChange={(checked) => setIncludeDinner(Boolean(checked))} />
                            <label
                                htmlFor="dinner"
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Include Dinner (₹{DINNER_PRICE_PER_PERSON}/person/night)
                            </label>
                        </div>
                    </div>
                   {totalPrice > 0 && (
                        <div className="space-y-3 rounded-lg border bg-muted/50 p-4">
                            <h4 className="font-semibold">Price Breakdown</h4>
                            <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                    <span>Room ({numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'})</span>
                                    <span>₹{roomPrice.toFixed(2)}</span>
                                </div>
                                {includeBreakfast && (
                                <div className="flex justify-between">
                                    <span>Breakfast</span>
                                    <span>₹{breakfastPrice.toFixed(2)}</span>
                                </div>
                                )}
                                {includeDinner && (
                                <div className="flex justify-between">
                                    <span>Dinner</span>
                                    <span>₹{dinnerPrice.toFixed(2)}</span>
                                </div>
                                )}
                            </div>
                            <Separator />
                            <div className="flex justify-between font-bold text-lg">
                                <span>Total Price</span>
                                <span>₹{totalPrice.toFixed(2)}</span>
                            </div>
                        </div>
                    )}

                </CardContent>
                <CardFooter>
                    <Button 
                        className="w-full" 
                        size="lg" 
                        onClick={handleBooking}
                        disabled={!dateRange?.to || isBooking || totalPrice <= 0}
                    >
                        {isBooking ? <Image src="/loader.png" alt="Booking..." width={20} height={20} className="animate-pulse" /> : 'Confirm Booking'}
                    </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
    <Dialog open={isConfirmationOpen} onOpenChange={setIsConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <PartyPopper className="h-16 w-16 text-primary" />
            </div>
            <DialogTitle className="text-center text-2xl font-bold">Booking Confirmed!</DialogTitle>
            <DialogDescription className="text-center">
              Your reservation for the {room?.roomType} has been successfully made. We look forward to welcoming you!
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button className="w-full" onClick={() => router.push('/account/reservations')}>
              View My Reservations
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function BookingSkeleton() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <div>
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-6 w-1/2 mt-2" />
                </div>
                 <div className="space-y-4">
                    <Skeleton className="w-full aspect-video rounded-xl" />
                    <div className="grid grid-cols-5 gap-2">
                        <Skeleton className="aspect-video rounded-md" />
                        <Skeleton className="aspect-video rounded-md" />
                        <Skeleton className="aspect-video rounded-md" />
                    </div>
                </div>
                <div className="mt-6">
                    <Skeleton className="h-8 w-1/4 mb-4" />
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-5 w-full" />
                    </div>
                </div>
            </div>
            <div>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-5 w-full mt-2" />
                    </CardHeader>
                    <CardContent className="grid gap-6">
                        <div className="grid gap-2">
                            <Skeleton className="h-6 w-1/3" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div className="grid gap-2">
                            <Skeleton className="h-6 w-1/3" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                         <div className="space-y-4">
                            <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-6 w-full" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-12 w-full" />
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
