'use client';

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusCircle, Pencil, Trash } from "lucide-react"
import Image from "next/image"
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from 'zod'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import type { GalleryImage as GalleryImageType } from "@/lib/types"
import { useCollection, useFirestore, useFirebase, useMemoFirebase, uploadFile, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase"
import { collection, query, orderBy, doc } from "firebase/firestore"
import { Skeleton } from "@/components/ui/skeleton";
import type { Storage } from "firebase/storage";

const imageSchema = z.object({
  title: z.string().min(1, "Title is required."),
  imageHint: z.string().min(1, "Image hint is required."),
  imageFile: z.any().optional(),
  imageUrl: z.string().optional(),
  linkUrl: z.string().url().optional().or(z.literal('')),
});

type ImageFormValues = z.infer<typeof imageSchema>;

function ImageDialog({
  open,
  setOpen,
  image,
  storage,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  image?: GalleryImageType | null;
  storage: Storage;
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditing = !!image;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const form = useForm<ImageFormValues>({
    resolver: zodResolver(imageSchema),
    defaultValues: { title: '', imageHint: '', imageUrl: '', imageFile: null, linkUrl: '' },
  });

  useEffect(() => {
    if (isEditing && image) {
      form.reset({
        title: image.title,
        imageHint: image.imageHint || '',
        imageUrl: image.imageUrl,
        linkUrl: image.linkUrl || '',
        imageFile: null,
      });
      setPreviewUrl(image.imageUrl || null);
    } else {
      form.reset({ title: '', imageHint: '', imageUrl: '', imageFile: null, linkUrl: '' });
      setPreviewUrl(null);
    }
  }, [image, isEditing, form, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: ImageFormValues) => {
    if (!firestore) return;
    
    let imageUrl = data.imageUrl;
    const imageFile = data.imageFile?.[0];

    if (imageFile) {
        try {
            imageUrl = await uploadFile(storage, imageFile, 'gallery/');
        } catch (error) {
            toast({ title: "Upload Failed", description: "Could not upload image.", variant: "destructive"});
            return;
        }
    } else if (!isEditing && !imageUrl) {
        toast({ title: "Image Required", description: "Please select an image to upload.", variant: "destructive"});
        return;
    }

    const imageData: Omit<GalleryImageType, 'id'> = {
        title: data.title,
        imageHint: data.imageHint || '',
        imageUrl: imageUrl || '',
        linkUrl: data.linkUrl,
    };
    
    if (isEditing && image?.id) {
        await updateDocumentNonBlocking(doc(firestore, 'gallery', image.id), imageData);
        toast({ title: 'Success', description: 'Image updated.' });
    } else {
        await addDocumentNonBlocking(collection(firestore, 'gallery'), imageData);
        toast({ title: 'Success', description: 'New image added.' });
    }
    
    setOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset();
      setPreviewUrl(null);
    }
    setOpen(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Image' : 'Add New Image'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl><Input placeholder="e.g., Hotel Lobby" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="imageFile" render={({ field }) => (
              <FormItem>
                <FormLabel>Image File</FormLabel>
                <FormControl>
                    <Input type="file" accept="image/*" onChange={e => {
                        field.onChange(e.target.files);
                        handleFileChange(e);
                    }} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            {previewUrl && <Image src={previewUrl} alt="Preview" width={200} height={100} className="rounded-md object-cover w-full aspect-video" />}

            <FormField control={form.control} name="imageHint" render={({ field }) => (
              <FormItem>
                <FormLabel>AI Hint</FormLabel>
                <FormControl><Input placeholder="e.g., hotel lobby" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="linkUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Link URL (Optional)</FormLabel>
                  <FormControl><Input type="url" placeholder="https://example.com/your-link" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="animate-pulse" /> : "Save"}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function GalleryManagementPage() {
  const { firestore, storage } = useFirebase();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<GalleryImageType | null>(null);

  const galleryQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'gallery'), orderBy('title'));
  }, [firestore]);

  const { data: galleryImages, isLoading } = useCollection<GalleryImageType>(galleryQuery);

  const handleDelete = () => {
    if (!firestore || !selectedImage) return;
    deleteDocumentNonBlocking(doc(firestore, 'gallery', selectedImage.id));
    setIsDeleteDialogOpen(false);
    setSelectedImage(null);
  };
  
  const openFormForNew = () => {
    setSelectedImage(null);
    setIsFormOpen(true);
  }

  const openFormForEdit = (image: GalleryImageType) => {
    setSelectedImage(image);
    setIsFormOpen(true);
  }

  const openDeleteDialog = (image: GalleryImageType) => {
    setSelectedImage(image);
    setIsDeleteDialogOpen(true);
  }

  return (
    <>
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-2xl font-bold">Image Gallery</h1>
          <p className="text-muted-foreground">Manage the images that showcase your hotel.</p>
        </div>
        <Button onClick={openFormForNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Image
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {isLoading && Array.from({length: 4}).map((_, i) => (
            <Card key={i}>
                <Skeleton className="aspect-video w-full" />
                <CardHeader><Skeleton className="h-5 w-3/4" /></CardHeader>
                <CardFooter className="flex justify-end gap-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                </CardFooter>
            </Card>
        ))}
        {galleryImages?.map(galleryImage => {
          return (
            <Card key={galleryImage.id} className="overflow-hidden">
                <div className="relative aspect-video">
                    <Image
                        src={galleryImage.imageUrl}
                        alt={galleryImage.title}
                        fill
                        className="object-cover transition-transform duration-300 hover:scale-110"
                        data-ai-hint={galleryImage.imageHint}
                    />
                </div>
              <CardHeader>
                <CardTitle className="text-base">{galleryImage.title}</CardTitle>
              </CardHeader>
              <CardFooter className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => openFormForEdit(galleryImage)}>
                    <Pencil className="mr-2 h-4 w-4" /> Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => openDeleteDialog(galleryImage)}>
                    <Trash className="mr-2 h-4 w-4" /> Delete
                </Button>
              </CardFooter>
            </Card>
          )
        })}
         {!isLoading && galleryImages?.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground">No images in the gallery yet.</p>
        )}
      </div>
    </div>

    {storage && <ImageDialog open={isFormOpen} setOpen={setIsFormOpen} image={selectedImage} storage={storage} />}

    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the image from the gallery and storage.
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
