'use client';

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";

export default function AccountPasswordPage() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <Card>
        <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
                Update your password. Make sure it's a strong one.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="current-password">Current password</Label>
                <div className="relative">
                <Input id="current-password" type={showCurrent ? 'text' : 'password'} />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                    onClick={() => setShowCurrent((prev) => !prev)}
                    >
                    {showCurrent ? <EyeOff /> : <Eye />}
                    <span className="sr-only">{showCurrent ? 'Hide password' : 'Show password'}</span>
                </Button>
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <div className="relative">
                <Input id="new-password" type={showNew ? 'text' : 'password'} />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                    onClick={() => setShowNew((prev) => !prev)}
                    >
                    {showNew ? <EyeOff /> : <Eye />}
                    <span className="sr-only">{showNew ? 'Hide password' : 'Show password'}</span>
                </Button>
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <div className="relative">
                <Input id="confirm-password" type={showConfirm ? 'text' : 'password'} />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    >
                    {showConfirm ? <EyeOff /> : <Eye />}
                    <span className="sr-only">{showConfirm ? 'Hide password' : 'Show password'}</span>
                </Button>
                </div>
            </div>
        </CardContent>
        <CardFooter>
            <Button type="submit" className="w-full">Update password</Button>
        </CardFooter>
    </Card>
  )
}
