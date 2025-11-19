"use client";

import { useState } from "react";
import type { User } from "@/lib/types";
import { generateNotification, type GenerateNotificationOutput } from "@/ai/flows/admin-generate-notification";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, Sparkles } from "lucide-react";
import Image from "next/image";

export function MessagingClient({ users }: { users: User[] }) {
    const { toast } = useToast();
    const [selectedUserId, setSelectedUserId] = useState<string | undefined>(users.filter(u => !u.isAdmin)[0]?.id);
    const [lodgingOffer, setLodgingOffer] = useState("15% off your next stay");
    const [diningOffer, setDiningOffer] = useState("a complimentary appetiser at our restaurant");
    
    const [isLoading, setIsLoading] = useState(false);
    const [generatedNotification, setGeneratedNotification] = useState<GenerateNotificationOutput | null>(null);

    const selectedUser = users.find(u => u.id === selectedUserId);

    const handleGenerate = async () => {
        if (!selectedUser) {
            toast({
                title: 'Error',
                description: 'Please select a user first.',
                variant: 'destructive',
              });
            return;
        }
        
        setIsLoading(true);
        setGeneratedNotification(null);

        try {
            const result = await generateNotification({
                userId: selectedUser.id,
                userName: `${selectedUser.firstName} ${selectedUser.lastName}`,
                knownLodgingOffer: lodgingOffer,
                knownDiningOffer: diningOffer,
                priorStay: selectedUser.priorStay || false,
                daysSinceLastStay: selectedUser.daysSinceLastStay,
            });
            setGeneratedNotification(result);
        } catch (error) {
            console.error("Error generating notification:", error);
            toast({
                title: 'Generation Failed',
                description: 'Could not generate notification. Please try again.',
                variant: 'destructive',
              });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = () => {
        if (!generatedNotification || !selectedUser) return;
        toast({
            title: 'Notification Sent!',
            description: `A notification has been sent to ${selectedUser.firstName} ${selectedUser.lastName}.`,
          });
        setGeneratedNotification(null);
    }
    
    const nonAdminUsers = users.filter(u => !u.isAdmin);

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
            <CardHeader>
                <CardTitle>Notification Composer</CardTitle>
                <CardDescription>Select a user and define offers to generate a message.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="user-select">Target User</Label>
                    <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                        <SelectTrigger id="user-select">
                            <SelectValue placeholder="Select a user" />
                        </SelectTrigger>
                        <SelectContent>
                            {nonAdminUsers.map(user => (
                                <SelectItem key={user.id} value={user.id}>{user.firstName} {user.lastName}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {selectedUser && (
                    <div className="text-sm text-muted-foreground">
                        <p><strong>Prior Stay:</strong> {selectedUser.priorStay ? `Yes, ${selectedUser.daysSinceLastStay} days ago` : 'No'}</p>
                    </div>
                )}

                <div className="grid gap-2">
                    <Label htmlFor="lodging-offer">Lodging Offer</Label>
                    <Input id="lodging-offer" value={lodgingOffer} onChange={(e) => setLodgingOffer(e.target.value)} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="dining-offer">Dining Offer</Label>
                    <Input id="dining-offer" value={diningOffer} onChange={(e) => setDiningOffer(e.target.value)} />
                </div>
            </CardContent>
            <CardFooter>
                <Button onClick={handleGenerate} disabled={isLoading || !selectedUserId} className="w-full">
                    {isLoading ? <Image src="/loader.png" alt="Loading..." width={16} height={16} className="mr-2 animate-pulse" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Generate with AI
                </Button>
            </CardFooter>
        </Card>

        <div className="lg:col-span-2">
            <Card className="h-full">
            <CardHeader>
                <CardTitle>Generated Notification</CardTitle>
                <CardDescription>
                    Preview the AI-generated notification below. You can edit it before sending.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
                        <Image src="/loader.png" alt="Loading..." width={32} height={32} className="animate-pulse" />
                        <p className="mt-4 font-medium">Generating your personalized notification...</p>
                        <p className="text-sm text-muted-foreground">Please wait a moment.</p>
                    </div>
                )}
                {!isLoading && !generatedNotification && (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center">
                        <p className="font-medium">Your generated notification will appear here.</p>
                        <p className="text-sm text-muted-foreground">Click "Generate with AI" to start.</p>
                    </div>
                )}
                 {generatedNotification && (
                     <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="notification-title">Title</Label>
                            <Input id="notification-title" value={generatedNotification.notificationTitle} onChange={e => setGeneratedNotification(prev => prev ? {...prev, notificationTitle: e.target.value} : null)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="notification-body">Body</Label>
                            <Textarea id="notification-body" value={generatedNotification.notificationBody} rows={5} onChange={e => setGeneratedNotification(prev => prev ? {...prev, notificationBody: e.target.value} : null)} />
                        </div>
                     </div>
                 )}
            </CardContent>
            {generatedNotification && (
                 <CardFooter className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setGeneratedNotification(null)}>Discard</Button>
                    <Button onClick={handleSend}>
                        <Send className="mr-2 h-4 w-4" />
                        Send Notification
                    </Button>
                </CardFooter>
            )}
            </Card>
        </div>
    </div>
  )
}
