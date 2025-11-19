'use client';

import { PlusCircle, Pencil, Trash } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, orderBy, doc } from "firebase/firestore"
import type { Staff } from "@/lib/types"
import Image from "next/image"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from 'zod'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const staffSchema = z.object({
  name: z.string().min(1, "Name is required."),
  email: z.string().email("Invalid email address."),
  role: z.enum(['Manager', 'Housekeeping', 'Front Desk', 'Maintenance']),
  avatarImageId: z.string().optional(),
});

type StaffFormValues = z.infer<typeof staffSchema>;

function StaffDialog({
  open,
  setOpen,
  staffMember,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  staffMember?: Staff | null;
}) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditing = !!staffMember;

  const form = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: isEditing ? staffMember : {
      name: '',
      email: '',
      role: 'Front Desk',
      avatarImageId: 'user-avatar-1',
    },
  });

  const onSubmit = async (data: StaffFormValues) => {
    if (!firestore) return;

    const processedData = {
        ...data,
        avatarImageId: data.role === 'Manager' ? 'user-avatar-2' : 'user-avatar-1', // Simple logic for avatar
    };
    
    if (isEditing && staffMember?.id) {
      const docRef = doc(firestore, 'staff', staffMember.id);
      updateDocumentNonBlocking(docRef, processedData);
      toast({ title: 'Success', description: 'Staff member updated.' });
    } else {
      addDocumentNonBlocking(collection(firestore, 'staff'), processedData);
      toast({ title: 'Success', description: 'New staff member added.' });
    }
    setOpen(false);
    form.reset();
  };
  
  const handleOpenChange = (open: boolean) => {
    if(!open) form.reset();
    setOpen(open);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Staff Member' : 'Add New Staff'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the details for this staff member.' : 'Add a new member to your team.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl><Input placeholder="e.g., Michael Scott" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl><Input type="email" placeholder="e.g., m.scott@example.com" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="role" render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select a role" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="Front Desk">Front Desk</SelectItem>
                      <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                      <SelectItem value="Maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
                <Button type="submit">
                    {form.formState.isSubmitting ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="animate-pulse" /> : 'Save Staff'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
  
export default function StaffManagementPage() {
  const firestore = useFirestore();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);

  const staffQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'staff'), orderBy('name'));
  }, [firestore]);

  const { data: staff, isLoading } = useCollection<Staff>(staffQuery);

  const handleDelete = () => {
    if (!firestore || !selectedStaff) return;
    deleteDocumentNonBlocking(doc(firestore, 'staff', selectedStaff.id));
    setIsDeleteDialogOpen(false);
    setSelectedStaff(null);
  };

  const openFormForNew = () => {
    setSelectedStaff(null);
    setIsFormOpen(true);
  }

  const openFormForEdit = (staffMember: Staff) => {
    setSelectedStaff(staffMember);
    setIsFormOpen(true);
  }

    return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
                <CardTitle>Staff Management</CardTitle>
                <CardDescription>
                View and manage your hotel staff.
                </CardDescription>
            </div>
            <Button size="sm" className="h-8 gap-1" onClick={openFormForNew}>
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Add Staff
              </span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse mx-auto" />
                  </TableCell>
                </TableRow>
              ) : staff && staff.length > 0 ? (
                staff.map(staffMember => {
                  const image = PlaceHolderImages.find(img => img.id === staffMember.avatarImageId);
                  const fallback = staffMember.name.split(' ').map(n => n[0]).join('');
                  return (
                    <TableRow key={staffMember.id}>
                      <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                              <Avatar className="hidden h-9 w-9 sm:flex">
                                  {image && <AvatarImage src={image.imageUrl} alt={staffMember.name} data-ai-hint={image.imageHint} />}
                                  <AvatarFallback>{fallback}</AvatarFallback>
                              </Avatar>
                              <div className="grid gap-0.5">
                                  <p className="font-medium">{staffMember.name}</p>
                                  <p className="text-sm text-muted-foreground">{staffMember.email}</p>
                              </div>
                          </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{staffMember.role}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openFormForEdit(staffMember)}>
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => {setSelectedStaff(staffMember); setIsDeleteDialogOpen(true);}}>
                            <Trash className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                    No staff members found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <StaffDialog open={isFormOpen} setOpen={setIsFormOpen} staffMember={selectedStaff} />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this staff member.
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
  