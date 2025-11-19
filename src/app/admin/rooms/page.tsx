
'use client';

import { File, PlusCircle, Pencil, Trash, X as CloseIcon, Users, Bed, Tag, IndianRupee, Wifi, Tv, Refrigerator, CookingPot, Beer, Heater, Fan, Sun, Star, Bath, Droplets, Spray, Speaker, Phone, Usb, AlarmClock, Coffee, GlassWater, Lock, Siren, Wind, Shirt, Feather } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCollection, useFirestore, useFirebase, useMemoFirebase, uploadFile } from "@/firebase"
import { collection, query, orderBy, doc } from "firebase/firestore"
import type { Room } from "@/lib/types"
import Image from "next/image"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from 'zod'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Storage } from "firebase/storage"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea } from "@/components/ui/scroll-area"

const amenitiesList = [
    {
        category: '🛏️ Room Comfort & Essentials',
        items: [
            { id: 'Comfortable bed', label: 'Comfortable bed' },
            { id: 'High-quality linens', label: 'High-quality linens' },
            { id: 'Blackout curtains', label: 'Blackout curtains' },
            { id: 'Air conditioning', label: 'Air conditioning' },
            { id: 'Heating', label: 'Heating' },
            { id: 'Ceiling fan', label: 'Ceiling fan' },
            { id: 'Soundproof windows', label: 'Soundproof windows' },
            { id: 'Wardrobe or closet', label: 'Wardrobe or closet' },
            { id: 'Luggage rack', label: 'Luggage rack' },
            { id: 'Full-length mirror', label: 'Full-length mirror' },
            { id: 'Iron and ironing board', label: 'Iron and ironing board' },
        ]
    },
    {
        category: '💡 Technology & Entertainment',
        items: [
            { id: 'Smart TV', label: 'Smart TV / LED TV' },
            { id: 'High-speed Wi-Fi', label: 'High-speed Wi-Fi' },
            { id: 'Telephone', label: 'Telephone' },
            { id: 'Power outlets near bed', label: 'Power outlets near bed' },
            { id: 'USB charging ports', label: 'USB charging ports' },
            { id: 'Alarm clock', label: 'Alarm clock' },
        ]
    },
    {
        category: '🍵 Food & Beverage Facilities',
        items: [
            { id: 'Electric kettle', label: 'Electric kettle / Coffee maker' },
            { id: 'Complimentary tea and coffee', label: 'Complimentary tea and coffee' },
            { id: 'Mini-fridge or minibar', label: 'Mini-fridge or minibar' },
            { id: 'Bottled water', label: 'Bottled water' },
            { id: 'Room service menu', label: 'Room service menu' },
        ]
    },
    {
        category: '🚿 Bathroom Amenities',
        items: [
            { id: 'Attached private bathroom', label: 'Attached private bathroom' },
            { id: 'Hot and cold water', label: 'Hot and cold water' },
            { id: 'Shower or bathtub', label: 'Shower or bathtub' },
            { id: 'Towels', label: 'Towels' },
            { id: 'Toiletries', label: 'Toiletries (shampoo, soap, etc.)' },
            { id: 'Hair dryer', label: 'Hair dryer' },
            { id: 'Bathroom slippers', label: 'Bathroom slippers' },
            { id: 'Bathrobe', label: 'Bathrobe' },
        ]
    },
    {
        category: '🧳 Convenience & Safety',
        items: [
            { id: 'Electronic safe', label: 'Electronic safe' },
            { id: 'Key card access', label: 'Key card access' },
            { id: 'Fire alarm and smoke detector', label: 'Fire alarm and smoke detector' },
            { id: 'Room cleaning service', label: 'Daily housekeeping' },
            { id: 'Laundry service', label: 'Laundry service (on request)' },
            { id: 'Writing desk and chair', label: 'Writing desk and chair' },
        ]
    },
    {
        category: '🌆 View & Outdoor Access',
        items: [
            { id: 'Balcony or terrace', label: 'Balcony or terrace' },
            { id: 'City view', label: 'City view' },
            { id: 'Garden view', label: 'Garden view' },
            { id: 'Pool view', label: 'Pool view' },
        ]
    }
] as const;

const roomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required."),
  roomType: z.string().min(1, "Room type is required."),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1."),
  pricePerNight: z.coerce.number().min(0, "Price must be a positive number."),
  amenities: z.array(z.string()).default([]),
  imageUrls: z.array(z.string()).optional(),
  imageFiles: z.any().optional(),
});

type RoomFormValues = z.infer<typeof roomSchema>;

function RoomDialog({
  open,
  setOpen,
  room,
  storage,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  room?: Room | null;
  storage: Storage;
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditing = !!room;
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      roomNumber: '',
      roomType: 'Single',
      capacity: 1,
      pricePerNight: 100,
      amenities: [],
      imageUrls: [],
      imageFiles: null
    },
  });

  useEffect(() => {
    if (isEditing && room) {
        form.reset({
            ...room,
            amenities: room.amenities || [],
            imageFiles: null,
            imageUrls: room.imageUrls || [],
        });
        setPreviewUrls(room.imageUrls || []);
    } else {
        form.reset({
            roomNumber: '',
            roomType: 'Single',
            capacity: 1,
            pricePerNight: 100,
            amenities: [],
            imageUrls: [],
            imageFiles: null,
        });
        setPreviewUrls([]);
    }
  }, [room, isEditing, form, open]);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
        const newFilePreviews = Array.from(files).map(file => URL.createObjectURL(file));
        const totalPreviews = previewUrls.length + newFilePreviews.length;

        if (totalPreviews > 10) {
            toast({ title: "Too many images", description: "You can upload a maximum of 10 images.", variant: "destructive" });
            return;
        }

        setPreviewUrls(prev => [...prev, ...newFilePreviews]);
    }
  };

  const removePreview = (index: number) => {
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    const currentFiles = form.getValues('imageFiles');
    if (currentFiles) {
        const newFiles = Array.from(currentFiles).filter((_, i) => i !== index);
        // This part is tricky with FileList, might need a different approach
        // for removing files from the input if needed. Usually we just manage the previews.
    }
  }

  const onSubmit = async (data: RoomFormValues) => {
    if (!firestore) return;
    setIsUploading(true);
    form.clearErrors();

    let existingImageUrls = data.imageUrls || [];
    const imageFiles = data.imageFiles;
    let uploadedImageUrls: string[] = [];

    if (imageFiles && imageFiles.length > 0) {
        if ((existingImageUrls.length + imageFiles.length) > 10) {
             toast({ title: "Limit Exceeded", description: `You can only add ${10 - existingImageUrls.length} more images.`, variant: "destructive"});
             setIsUploading(false);
             return;
        }
        try {
            const uploadPromises = Array.from(imageFiles).map(file => uploadFile(storage, file as File, 'rooms/'));
            uploadedImageUrls = await Promise.all(uploadPromises);
        } catch (error) {
            toast({ title: "Image Upload Failed", description: "Could not upload the new images.", variant: "destructive"});
            setIsUploading(false);
            return;
        }
    }
    
    const finalImageUrls = [...existingImageUrls, ...uploadedImageUrls];

    const processedData = {
      ...data,
      imageUrls: finalImageUrls,
    };
    
    delete processedData.imageFiles; // Do not save file input to Firestore

    if (isEditing && room?.id) {
      const docRef = doc(firestore, 'rooms', room.id);
      await updateDocumentNonBlocking(docRef, processedData);
      toast({ title: 'Success', description: 'Room updated.' });
    } else {
      await addDocumentNonBlocking(collection(firestore, 'rooms'), processedData);
      toast({ title: 'Success', description: 'New room added.' });
    }
    setIsUploading(false);
    setOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if(!open) {
      form.reset();
      setPreviewUrls([]);
    }
    setOpen(open);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Room' : 'Add New Room'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the details for this room.' : 'Add a new room to your hotel.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <ScrollArea className="h-[60vh] p-1">
            <div className="space-y-6 px-5">
                <FormField control={form.control} name="imageFiles" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Room Images (up to 10)</FormLabel>
                        <FormControl><Input type="file" accept="image/*" multiple onChange={(e) => {
                            field.onChange(e.target.files);
                            handleFileChange(e);
                        }} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {previewUrls.map((url, index) => (
                        <div key={index} className="relative">
                            <Image src={url} alt={`Preview ${index + 1}`} width={100} height={100} className="w-full h-auto object-cover rounded-md aspect-square" />
                            <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                onClick={() => removePreview(index)}
                            >
                                <CloseIcon className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="roomNumber" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room Number</FormLabel>
                      <FormControl><Input placeholder="e.g., 101" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="roomType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room Type</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select type..." /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Single">Single</SelectItem>
                            <SelectItem value="Double">Double</SelectItem>
                            <SelectItem value="Suite">Suite</SelectItem>
                            <SelectItem value="Penthouse">Penthouse</SelectItem>
                          </SelectContent>
                        </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                 <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="capacity" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Capacity</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                   <FormField control={form.control} name="pricePerNight" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price / Night</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                 <FormField
                    control={form.control}
                    name="amenities"
                    render={() => (
                        <FormItem>
                            {amenitiesList.map(category => (
                                <div key={category.category} className="space-y-4 rounded-lg border p-4">
                                    <FormLabel className="text-base font-semibold">{category.category}</FormLabel>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {category.items.map((amenity) => (
                                        <FormField
                                        key={amenity.id}
                                        control={form.control}
                                        name="amenities"
                                        render={({ field }) => {
                                            return (
                                            <FormItem
                                                key={amenity.id}
                                                className="flex flex-row items-center space-x-3 space-y-0"
                                            >
                                                <FormControl>
                                                <Checkbox
                                                    checked={field.value?.includes(amenity.id)}
                                                    onCheckedChange={(checked) => {
                                                    return checked
                                                        ? field.onChange([...field.value, amenity.id])
                                                        : field.onChange(
                                                            field.value?.filter(
                                                            (value) => value !== amenity.id
                                                            )
                                                        )
                                                    }}
                                                />
                                                </FormControl>
                                                <FormLabel className="font-normal text-sm flex items-center gap-2">
                                                    {amenity.label}
                                                </FormLabel>
                                            </FormItem>
                                            )
                                        }}
                                        />
                                    ))}
                                    </div>
                                </div>
                            ))}
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
            </ScrollArea>
            <DialogFooter className="border-t pt-4">
                <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                <Button type="submit" disabled={isUploading}>
                    {isUploading ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="animate-pulse" /> : 'Save Room'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function RoomManagementPage() {
  const { firestore, storage } = useFirebase();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const roomsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rooms'), orderBy('roomNumber'));
  }, [firestore]);

  const { data: rooms, isLoading } = useCollection<Room>(roomsQuery);

  const handleDelete = () => {
    if (!firestore || !selectedRoom) return;
    deleteDocumentNonBlocking(doc(firestore, 'rooms', selectedRoom.id));
    setIsDeleteDialogOpen(false);
    setSelectedRoom(null);
  };

  const openFormForNew = () => {
    setSelectedRoom(null);
    setIsFormOpen(true);
  }

  const openFormForEdit = (room: Room) => {
    setSelectedRoom(room);
    setIsFormOpen(true);
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="font-headline text-2xl font-bold">Room Management</h1>
            <p className="text-muted-foreground">Manage your hotel rooms and their details.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 gap-1">
            <File className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Export
            </span>
          </Button>
          <Button size="sm" className="h-8 gap-1" onClick={openFormForNew}>
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Add Room
            </span>
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
                <CardHeader className="p-0"><Skeleton className="aspect-video w-full" /></CardHeader>
                <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                </CardContent>
                <CardFooter className="p-4 flex justify-end gap-2">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-20" />
                </CardFooter>
            </Card>
        ))}
        {rooms?.map(room => (
            <Card key={room.id} className="flex flex-col">
                <CardHeader className="p-0">
                    <div className="relative aspect-video">
                        {room.imageUrls && room.imageUrls.length > 0 ? (
                            <Image
                                src={room.imageUrls[0]}
                                alt={room.roomType}
                                fill
                                className="object-cover rounded-t-lg"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-t-lg bg-muted">
                                <Image
                                    src="/logo.png"
                                    alt="Hotel Logo"
                                    width={64}
                                    height={64}
                                    className="object-contain"
                                />
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                    <Badge variant="secondary" className="mb-2">{room.roomNumber}</Badge>
                    <CardTitle className="text-xl font-headline">{room.roomType}</CardTitle>
                    <div className="flex items-center text-muted-foreground text-sm mt-2 gap-4">
                        <div className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {room.capacity} Guests</div>
                        <div className="flex items-center gap-1.5"><Bed className="h-4 w-4" /> {room.roomType}</div>
                    </div>
                </CardContent>
                <CardFooter className="p-4 border-t flex justify-between items-center">
                    <div className="flex items-center gap-1.5 font-bold text-lg text-primary">
                        <IndianRupee className="h-5 w-5" />
                        {room.pricePerNight} <span className="text-sm font-normal text-muted-foreground">/night</span>
                    </div>
                    <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openFormForEdit(room)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => { setSelectedRoom(room); setIsDeleteDialogOpen(true);}}>
                            <Trash className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                        </Button>
                    </div>
                </CardFooter>
            </Card>
        ))}
         {!isLoading && rooms?.length === 0 && (
            <Card className="md:col-span-2 lg:col-span-3 flex items-center justify-center p-12">
                <div className="text-center">
                    <h3 className="text-xl font-semibold">No Rooms Found</h3>
                    <p className="text-muted-foreground mt-2">Add a room to get started.</p>
                </div>
            </Card>
        )}
      </div>

      {storage && <RoomDialog open={isFormOpen} setOpen={setIsFormOpen} room={selectedRoom} storage={storage} />}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the room.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Yes, delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
