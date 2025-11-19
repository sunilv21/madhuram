
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, where, getDocs } from 'firebase/firestore';
import type { Reservation, Room, User, ServiceRequest, Invoice } from '@/lib/types';
import { format, differenceInCalendarDays, isWithinInterval } from 'date-fns';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useReactToPrint } from 'react-to-print';
import QRCode from 'qrcode';

// We need a class component to be a ref for react-to-print
class InvoiceToPrint extends React.Component<{
  reservation: Reservation,
  user: User,
  room: Room,
  foodOrders: ServiceRequest[],
  includeFood: boolean,
  qrCodeUrl: string | null
}> {
  render() {
    const { reservation, user, room, foodOrders, includeFood, qrCodeUrl } = this.props;

    const checkInDate = new Date(reservation.checkInDate);
    const checkOutDate = new Date(reservation.checkOutDate);
    const numberOfNights = differenceInCalendarDays(checkOutDate, checkInDate);
    
    const roomTotal = numberOfNights * room.pricePerNight;
    const breakfastTotal = reservation.breakfastIncluded ? numberOfNights * reservation.numberOfGuests * 500 : 0;
    const dinnerTotal = reservation.dinnerIncluded ? numberOfNights * reservation.numberOfGuests * 1000 : 0;
    const foodOrdersTotal = includeFood ? foodOrders.reduce((acc, order) => acc + (order.totalPrice || 0), 0) : 0;
  
    const subtotal = roomTotal + breakfastTotal + dinnerTotal + foodOrdersTotal;
    const gst = subtotal * 0.18;
    const grandTotal = subtotal + gst;

    const fullAddress = [
      user.addressLine1,
      user.addressLine2,
      user.city,
      user.state,
      user.postalCode,
      user.country,
    ].filter(Boolean).join(', ');

    return (
      <div className="bg-white">
        <div className="p-4 sm:p-8 md:p-12">
            <header className="flex flex-col-reverse md:flex-row items-start justify-between mb-10 gap-8">
              <div className="flex items-center gap-4">
                  <Image src="/logo.png" alt="Madhuram Logo" width={60} height={60} className="hidden sm:block" />
                  <div>
                      <h1 className="text-2xl font-bold font-headline text-gray-800">Madhuram Hotel</h1>
                      <p className="text-sm text-gray-500">123 Luxury Lane, Paradise City, 12345 | GSTIN: 22AAAAA0000A1Z5</p>
                  </div>
              </div>
              <div className="text-left md:text-right w-full md:w-auto">
                <h2 className="text-3xl sm:text-4xl font-bold text-primary tracking-wider">INVOICE</h2>
                <div className="mt-2 space-y-1 text-gray-500">
                    <p><span className="font-semibold text-gray-600">Invoice # </span> {reservation.id.slice(0, 8).toUpperCase()}</p>
                    <p><span className="font-semibold text-gray-600">Date: </span> {format(new Date(reservation.reservationDate), 'PPP')}</p>
                </div>
              </div>
            </header>
            
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <div>
                  <h3 className="font-semibold text-gray-600 mb-2">HOTEL INFORMATION</h3>
                  <p className="text-gray-500">Madhuram Hotel</p>
                  <p className="text-gray-500">123 Luxury Lane, Paradise City, 12345</p>
                  <p className="text-gray-500 mt-2">reservations@madhuram.com</p>
                  <p className="text-gray-500">(123) 456-7890</p>
              </div>
              <div className="md:text-right">
                  <h3 className="font-semibold text-gray-600 mb-2">BILL TO</h3>
                  <p className="font-bold text-lg text-gray-800">{user.firstName} {user.lastName}</p>
                  {fullAddress ? (
                      <>
                          <p className="text-gray-500">{user.addressLine1}</p>
                          {user.addressLine2 && <p className="text-gray-500">{user.addressLine2}</p>}
                          <p className="text-gray-500">{user.city}, {user.state} {user.postalCode}</p>
                          <p className="text-gray-500">{user.country}</p>
                      </>
                  ) : (
                      <p className="text-gray-500">No billing address on file.</p>
                  )}
                  <p className="text-gray-500 mt-2">{user.email}</p>
                  <p className="text-gray-500">{user.phoneNumber || 'No phone number'}</p>
                  {user.gstin && <p className="text-gray-500 mt-2">GSTIN: {user.gstin}</p>}
              </div>
            </section>

            <section>
                {/* Desktop Table */}
              <table className="w-full text-left table-auto mb-8 hidden md:table">
                <thead className="border-b-2 border-gray-200">
                  <tr className="text-gray-600 uppercase text-sm">
                    <th className="py-3 pr-4 font-semibold">Description</th>
                    <th className="py-3 px-4 font-semibold text-center">Quantity</th>
                    <th className="py-3 px-4 font-semibold text-right">Unit Price</th>
                    <th className="py-3 pl-4 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="py-4 pr-4">
                      <p className="font-medium text-gray-800">{room.roomType} Stay</p>
                      <p className="text-sm text-gray-500">Check-in: {format(checkInDate, 'PPP')}</p>
                      <p className="text-sm text-gray-500">Check-out: {format(checkOutDate, 'PPP')}</p>
                    </td>
                    <td className="py-4 px-4 text-center text-gray-600">{numberOfNights} Night(s)</td>
                    <td className="py-4 px-4 text-right text-gray-600">₹{room.pricePerNight.toFixed(2)}</td>
                    <td className="py-4 pl-4 text-right font-medium text-gray-800">₹{roomTotal.toFixed(2)}</td>
                  </tr>
                  {reservation.breakfastIncluded && (
                    <tr className="border-b border-gray-100">
                        <td className="py-4 pr-4 text-gray-800">Breakfast Package</td>
                        <td className="py-4 px-4 text-center text-gray-600">{numberOfNights * reservation.numberOfGuests}</td>
                        <td className="py-4 px-4 text-right text-gray-600">₹{500..toFixed(2)}</td>
                        <td className="py-4 pl-4 text-right font-medium text-gray-800">₹{breakfastTotal.toFixed(2)}</td>
                    </tr>
                  )}
                  {reservation.dinnerIncluded && (
                    <tr className="border-b border-gray-100">
                        <td className="py-4 pr-4 text-gray-800">Dinner Package</td>
                        <td className="py-4 px-4 text-center text-gray-600">{numberOfNights * reservation.numberOfGuests}</td>
                        <td className="py-4 px-4 text-right text-gray-600">₹{1000..toFixed(2)}</td>
                        <td className="py-4 pl-4 text-right font-medium text-gray-800">₹{dinnerTotal.toFixed(2)}</td>
                    </tr>
                  )}
                  {includeFood && foodOrders.map(order => (
                     <tr key={order.id} className="border-b border-gray-100">
                        <td className="py-4 pr-4">
                            <p className="font-medium text-gray-800">Food Order</p>
                            <p className="text-sm text-gray-500">{order.requestDetails.substring(0, 50)}...</p>
                            <p className="text-sm text-gray-500">Date: {format(new Date(order.requestDate), 'PP p')}</p>
                        </td>
                        <td className="py-4 px-4 text-center text-gray-600">1</td>
                        <td className="py-4 px-4 text-right text-gray-600">₹{(order.totalPrice || 0).toFixed(2)}</td>
                        <td className="py-4 pl-4 text-right font-medium text-gray-800">₹{(order.totalPrice || 0).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

                {/* Mobile List */}
                <div className="space-y-4 md:hidden mb-8">
                    <div className="font-semibold uppercase text-gray-600 border-b-2 border-gray-200 pb-2">Invoice Items</div>
                    {/* Room Stay */}
                    <div className="p-4 rounded-lg bg-gray-50">
                        <div className="flex justify-between items-center">
                            <p className="font-medium text-gray-800">{room.roomType} Stay</p>
                            <p className="font-medium text-gray-800">₹{roomTotal.toFixed(2)}</p>
                        </div>
                        <p className="text-sm text-gray-500">{numberOfNights} Night(s) @ ₹{room.pricePerNight.toFixed(2)}/night</p>
                        <p className="text-xs text-gray-500 mt-1">
                            {format(checkInDate, 'PPP')} to {format(checkOutDate, 'PPP')}
                        </p>
                    </div>
                    {/* Breakfast */}
                    {reservation.breakfastIncluded && (
                        <div className="p-4 rounded-lg bg-gray-50">
                            <div className="flex justify-between items-center">
                                <p className="font-medium text-gray-800">Breakfast Package</p>
                                <p className="font-medium text-gray-800">₹{breakfastTotal.toFixed(2)}</p>
                            </div>
                            <p className="text-sm text-gray-500">{numberOfNights * reservation.numberOfGuests} units @ ₹{500..toFixed(2)}/unit</p>
                        </div>
                    )}
                     {/* Dinner */}
                    {reservation.dinnerIncluded && (
                         <div className="p-4 rounded-lg bg-gray-50">
                            <div className="flex justify-between items-center">
                                <p className="font-medium text-gray-800">Dinner Package</p>
                                <p className="font-medium text-gray-800">₹{dinnerTotal.toFixed(2)}</p>
                            </div>
                            <p className="text-sm text-gray-500">{numberOfNights * reservation.numberOfGuests} units @ ₹{1000..toFixed(2)}/unit</p>
                        </div>
                    )}
                    {/* Food Orders */}
                    {includeFood && foodOrders.map(order => (
                        <div key={order.id} className="p-4 rounded-lg bg-gray-50">
                            <div className="flex justify-between items-center">
                                <p className="font-medium text-gray-800">Food Order</p>
                                <p className="font-medium text-gray-800">₹{(order.totalPrice || 0).toFixed(2)}</p>
                            </div>
                            <p className="text-sm text-gray-500 truncate">{order.requestDetails}</p>
                            <p className="text-xs text-gray-500 mt-1">{format(new Date(order.requestDate), 'PP p')}</p>
                        </div>
                    ))}
                </div>
            </section>
            
            <section className="flex flex-col-reverse md:flex-row justify-between items-start md:items-end gap-8 mb-10">
                <div>
                  {qrCodeUrl && (
                    <div>
                      <Image src={qrCodeUrl} alt="Invoice QR Code" width={100} height={100} />
                      <p className="text-xs text-gray-500 mt-2">Scan to verify</p>
                    </div>
                  )}
                </div>
                <div className="w-full md:w-auto">
                    <div className="space-y-2 w-full max-w-sm ml-auto">
                        <p className="flex justify-between">
                            <span className="text-gray-600">Subtotal:</span>
                            <span className="font-medium text-gray-800">₹{subtotal.toFixed(2)}</span>
                        </p>
                        <p className="flex justify-between">
                            <span className="text-gray-600">GST (18%):</span>
                            <span className="font-medium text-gray-800">₹{gst.toFixed(2)}</span>
                        </p>
                        <Separator className="my-2" />
                        <p className="flex justify-between font-bold text-xl text-primary">
                            <span>Total Amount:</span>
                            <span>₹{grandTotal.toFixed(2)}</span>
                        </p>
                    </div>
                </div>
            </section>
        </div>
      </div>
    );
  }
}

function InvoicePage() {
  const { reservationId } = useParams();
  const firestore = useFirestore();
  const [includeFood, setIncludeFood] = useState(false);
  const [foodOrders, setFoodOrders] = useState<ServiceRequest[]>([]);
  const [foodOrdersLoading, setFoodOrdersLoading] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const componentRef = useRef<InvoiceToPrint>(null);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `invoice-${reservationId}`,
  });
  
  const reservationRef = useMemoFirebase(() => {
    if (!firestore || !reservationId) return null;
    return doc(firestore, 'reservations', reservationId as string);
  }, [firestore, reservationId]);

  const { data: reservation, isLoading: reservationLoading } = useDoc<Reservation>(reservationRef);
  
  const userId = reservation?.userId;

  const userRef = useMemoFirebase(() => {
      if(!firestore || !userId) return null;
      return doc(firestore, 'users', userId);
  }, [firestore, userId]);
  
  const roomRef = useMemoFirebase(() => {
    if(!firestore || !reservation) return null;
    return doc(firestore, 'rooms', reservation.roomId);
  }, [firestore, reservation]);


  const { data: user, isLoading: userLoading } = useDoc<User>(userRef);
  const { data: room, isLoading: roomLoading } = useDoc<Room>(roomRef);

  useEffect(() => {
    const fetchFoodOrders = async () => {
      if (!firestore || !user || !reservation) return;
      setFoodOrdersLoading(true);
      const foodOrdersQuery = query(
        collection(firestore, 'foodOrders'),
        where('userId', '==', user.id)
      );
      const querySnapshot = await getDocs(foodOrdersQuery);
      const allOrders = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceRequest));
      
      const checkInDate = new Date(reservation.checkInDate);
      const checkOutDate = new Date(reservation.checkOutDate);
      
      const ordersDuringStay = allOrders.filter(order => 
        isWithinInterval(new Date(order.requestDate), { start: checkInDate, end: checkOutDate })
      );

      setFoodOrders(ordersDuringStay);
      setFoodOrdersLoading(false);
    };

    const generateAndSaveInvoiceRecord = async () => {
      if (!firestore || !reservation || !user || !room) return;
      
      const invoiceQuery = query(collection(firestore, 'invoices'), where('reservationId', '==', reservation.id));
      const existingInvoices = await getDocs(invoiceQuery);

      if (existingInvoices.empty) {
        const roomTotal = differenceInCalendarDays(new Date(reservation.checkOutDate), new Date(reservation.checkInDate)) * room.pricePerNight;
        const newInvoice: Omit<Invoice, 'id'> = {
          reservationId: reservation.id,
          userId: user.id,
          issuedDate: new Date().toISOString(),
          totalAmount: roomTotal, // Initial amount, can be updated later
        };
        await addDocumentNonBlocking(collection(firestore, 'invoices'), newInvoice);
      }
    };

    fetchFoodOrders();
    generateAndSaveInvoiceRecord();

    // Generate QR Code
    if (typeof window !== 'undefined') {
        const url = window.location.href;
        QRCode.toDataURL(url, { width: 100 })
          .then(setQrCodeUrl)
          .catch(err => console.error(err));
      }

  }, [firestore, user, reservation, room]);

  const isLoading = userLoading || roomLoading || reservationLoading || foodOrdersLoading;
  
  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-gray-100">
        <Image src="/loader.png" alt="Loading invoice..." width={48} height={48} className="animate-pulse" />
    </div>;
  }

  if (!reservation || !user || !room) {
    return <div className="flex h-screen items-center justify-center bg-gray-100"><p>Invoice not found.</p></div>;
  }
  
  return (
    <div className="bg-gray-100 min-h-screen p-2 sm:p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-lg">
        <InvoiceToPrint ref={componentRef} reservation={reservation} user={user} room={room} foodOrders={foodOrders} includeFood={includeFood} qrCodeUrl={qrCodeUrl} />
        <footer className="text-center text-gray-500 text-sm p-4 sm:p-8 bg-gray-50 rounded-b-lg border-t">
          <div className="flex justify-center items-center gap-4 mb-6">
            {foodOrders.length > 0 && (
                <div className="flex items-center space-x-2">
                    <Checkbox id="include-food" checked={includeFood} onCheckedChange={(checked) => setIncludeFood(Boolean(checked))} />
                    <Label htmlFor="include-food" className="font-medium">
                        Include {foodOrders.length} food order(s) from this stay in the invoice
                    </Label>
                </div>
            )}
          </div>
          <p>Thank you for staying with us at Madhuram Hotel.</p>
          <p>For any queries regarding this invoice, please contact us at billing@madhuram.com</p>
          <Button onClick={handlePrint} className="mt-6">
              <Printer className="mr-2 h-4 w-4" /> Print / Save as PDF
          </Button>
        </footer>
      </div>
    </div>
  );
}

export default InvoicePage;

    