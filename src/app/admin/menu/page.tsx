'use client';

import { useState, useEffect } from 'react';
import { useCollection, useFirebase, useFirestore, useMemoFirebase, uploadFile } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { MenuItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  File,
  PlusCircle,
  MoreHorizontal,
  Trash,
  Pencil,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import type { Storage } from 'firebase/storage';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const menuItemSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  description: z.string().optional(),
  price: z.coerce.number().min(0, 'Price must be a positive number.'),
  category: z.string().min(1, 'Category is required.'),
  available: z.boolean().default(true),
  imageUrl: z.string().optional(),
  imageFile: z.any().optional(),
});

type MenuItemFormValues = z.infer<typeof menuItemSchema>;

function MenuItemDialog({
  open,
  setOpen,
  menuItem,
  storage
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  menuItem?: MenuItem | null;
  storage: Storage;
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditing = !!menuItem;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const form = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      category: 'Burger',
      available: true,
      imageUrl: '',
      imageFile: null
    },
  });

  useEffect(() => {
    if (open) {
      if (isEditing && menuItem) {
        form.reset({
          ...menuItem,
          description: menuItem.description || '',
          imageFile: null,
        });
        setPreviewUrl(menuItem.imageUrl || null);
      } else {
        form.reset({
          name: '',
          description: '',
          price: 0,
          category: 'Burger',
          available: true,
          imageUrl: '',
          imageFile: null,
        });
        setPreviewUrl(null);
      }
    }
  }, [menuItem, isEditing, form, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  const onSubmit = async (data: MenuItemFormValues) => {
    if (!firestore) return;

    let finalImageUrl = data.imageUrl || '';
    const imageFile = data.imageFile?.[0];

    if (imageFile) {
        try {
            finalImageUrl = await uploadFile(storage, imageFile, 'menu-items/');
        } catch (error) {
            toast({ title: "Image Upload Failed", description: "Could not upload the image.", variant: "destructive"});
            return;
        }
    }

    const processedData: Omit<MenuItem, 'id'> = {
        name: data.name,
        description: data.description || '',
        price: data.price,
        category: data.category,
        available: data.available,
        imageUrl: finalImageUrl,
    };
    
    // Explicitly delete the imageFile property so it's not sent to Firestore
    delete (processedData as any).imageFile;


    if (isEditing && menuItem?.id) {
      const docRef = doc(firestore, 'menuItems', menuItem.id);
      updateDocumentNonBlocking(docRef, processedData);
      toast({ title: 'Success', description: 'Menu item updated.' });
    } else {
      const collectionRef = collection(firestore, 'menuItems');
      addDocumentNonBlocking(collectionRef, processedData);
      toast({ title: 'Success', description: 'New menu item added.' });
    }

    setOpen(false);
  };
  
  const handleOpenChange = (open: boolean) => {
    if(!open) {
        form.reset();
        setPreviewUrl(null);
    }
    setOpen(open);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Menu Item' : 'Add New Item'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details for this menu item.'
              : 'Add a new item to your menu.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="imageFile" render={({ field }) => (
                <FormItem>
                    <FormLabel>Image (Optional)</FormLabel>
                    <FormControl>
                        <Input type="file" accept="image/*" onChange={(e) => {
                            field.onChange(e.target.files);
                            handleFileChange(e);
                        }} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )} />
            {previewUrl && <Image src={previewUrl} alt="Item preview" width={400} height={225} className="w-full h-auto object-cover rounded-md" />}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Classic Burger" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., A juicy beef patty with lettuce, tomato, and our special sauce." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                        <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Burger">Burger</SelectItem>
                          <SelectItem value="Pizza">Pizza</SelectItem>
                          <SelectItem value="Pasta">Pasta</SelectItem>
                          <SelectItem value="Sandwich">Sandwich</SelectItem>
                          <SelectItem value="Snacks">Snacks</SelectItem>
                          <SelectItem value="Soup">Soup</SelectItem>
                          <SelectItem value="Chinese Platter">Chinese Platter</SelectItem>
                          <SelectItem value="South Indian">South Indian</SelectItem>
                          <SelectItem value="Chaat">Chaat</SelectItem>
                          <SelectItem value="Shakes">Shakes</SelectItem>
                          <SelectItem value="Continental">Continental</SelectItem>
                          <SelectItem value="Indian Main Course">Indian Main Course</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <FormField
              control={form.control}
              name="available"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Available</FormLabel>
                    <FormDescription>
                      Is this item currently available for order?
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="ghost">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="animate-pulse" /> : 'Save Item'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function MenuManagementPage() {
  const { firestore, storage } = useFirebase();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const menuItemsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(collection(firestore, 'menuItems'), orderBy('category'))
        : null,
    [firestore]
  );

  const { data: menuItems, isLoading } = useCollection<MenuItem>(menuItemsQuery);

  const handleAvailabilityChange = (item: MenuItem, available: boolean) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'menuItems', item.id);
    updateDocumentNonBlocking(docRef, { available });
    toast({
        title: "Status Updated",
        description: `${item.name} is now ${available ? 'available' : 'unavailable'}.`
    });
  }

  const handleDelete = () => {
    if (!firestore || !selectedItem) return;
    deleteDocumentNonBlocking(doc(firestore, 'menuItems', selectedItem.id));
    setIsDeleteDialogOpen(false);
    setSelectedItem(null);
  };
  
  const openFormForNew = () => {
    setSelectedItem(null);
    setIsFormOpen(true);
  }

  const openFormForEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setIsFormOpen(true);
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Menu Management</CardTitle>
            <CardDescription>
              Add, edit, and manage items on your hotel's menu.
            </CardDescription>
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
                Add Item
              </span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] sm:table-cell"><span className="sr-only">Image</span></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    <div className="flex justify-center p-8">
                        <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
                    </div>
                  </TableCell>
                </TableRow>
              ) : menuItems && menuItems.length > 0 ? (
                menuItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                        {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} width={64} height={64} className="aspect-square rounded-md object-cover"/> : <div className="h-16 w-16 bg-muted rounded-md flex items-center justify-center text-muted-foreground"><File className="h-6 w-6" /></div>}
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell>₹{item.price.toFixed(2)}</TableCell>
                    <TableCell>
                        <Switch
                            checked={item.available}
                            onCheckedChange={(checked) => handleAvailabilityChange(item, checked)}
                            aria-label="Toggle item availability"
                        />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onSelect={() => openFormForEdit(item)}>
                            <Pencil className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onSelect={() => {
                              setSelectedItem(item);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No menu items found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {storage && <MenuItemDialog open={isFormOpen} setOpen={setIsFormOpen} menuItem={selectedItem} storage={storage}/>}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the menu
              item.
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
  );
}
