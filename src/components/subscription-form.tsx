"use client";

import { useTransition, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { createSubscription, updateSubscription } from "@/app/subscriptions/actions";

type Subscription = {
    id?: string;
    name: string;
    price: number;
    currency: string;
    cycle: string;
    frequency?: number;
    next_payment_date: string | null;
    category: string;
    status?: string;
    start_date?: string | null;
    cancellation_date?: string | null;
    notes?: string | null;
    url?: string | null;
};

export function SubscriptionForm({
    subscription,
    isEditing = false,
}: {
    subscription?: Subscription;
    isEditing?: boolean;
}) {
    const [nextPaymentDate, setNextPaymentDate] = useState<Date | undefined>(
        subscription?.next_payment_date
            ? new Date(subscription.next_payment_date)
            : undefined
    );

    const [startDate, setStartDate] = useState<Date | undefined>(
        subscription?.start_date
            ? new Date(subscription.start_date)
            : undefined
    );

    const [cancellationDate, setCancellationDate] = useState<Date | undefined>(
        subscription?.cancellation_date
            ? new Date(subscription.cancellation_date)
            : undefined
    );

    const [status, setStatus] = useState<string>(subscription?.status || "Active");

    const [isPending, startTransition] = useTransition();

    async function handleSubmit(formData: FormData) {
        startTransition(async () => {
            if (isEditing && subscription?.id) {
                formData.append("id", subscription.id);
                await updateSubscription(formData);
            } else {
                await createSubscription(formData);
            }
        });
    }

    return (
        <Card className="w-full max-w-lg">
            <CardHeader>
                <CardTitle className="text-xl">
                    {isEditing ? "Edit Subscription" : "Add New Subscription"}
                </CardTitle>
                <CardDescription>
                    {isEditing
                        ? "Update subscription details."
                        : "Track a new subscription service."}
                </CardDescription>
            </CardHeader>
            <form action={handleSubmit}>
                <CardContent className="grid gap-4">
                    {/* Status Selection (Only if editing or explicitly needed, but user might want to set canceled upon start? Probably not, mostly for editing) */}
                    <div className="grid gap-2">
                        <Label htmlFor="status">Status</Label>
                        <Select name="status" value={status} onValueChange={setStatus}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="name">Service Name</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="e.g. Spotify"
                            defaultValue={subscription?.name}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="price">Price</Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                placeholder="980"
                                defaultValue={subscription?.price}
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="currency">Currency</Label>
                            <Select name="currency" defaultValue={subscription?.currency || "JPY"}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="JPY">JPY (¥)</SelectItem>
                                    <SelectItem value="USD">USD ($)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label>Billing Cycle</Label>
                        <div className="flex gap-2 items-center">
                            <div className="flex items-center gap-2">
                                <span className="text-sm">Every</span>
                                <Input
                                    id="frequency"
                                    name="frequency"
                                    type="number"
                                    min="1"
                                    className="w-20"
                                    defaultValue={subscription?.frequency || 1}
                                />
                            </div>
                            <Select name="cycle" defaultValue={subscription?.cycle || "Monthly"}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Monthly">Month(s)</SelectItem>
                                    <SelectItem value="Yearly">Year(s)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="category">Category</Label>
                        <Select name="category" defaultValue={subscription?.category || "Entertainment"}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Entertainment">Entertainment</SelectItem>
                                <SelectItem value="Work">Work</SelectItem>
                                <SelectItem value="Life">Life</SelectItem>
                                <SelectItem value="Study">Study</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label>Next Payment Date</Label>
                        <div className="flex gap-2">
                            <input
                                type="hidden"
                                name="next_payment_date"
                                value={nextPaymentDate ? format(nextPaymentDate, "yyyy-MM-dd") : ""}
                            />
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !nextPaymentDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {nextPaymentDate ? format(nextPaymentDate, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={nextPaymentDate}
                                        onSelect={setNextPaymentDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="url">URL (Optional)</Label>
                        <Input
                            id="url"
                            name="url"
                            type="url"
                            placeholder="https://..."
                            defaultValue={subscription?.url || ""}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="notes">Notes (Optional)</Label>
                        <Textarea
                            id="notes"
                            name="notes"
                            placeholder="Add some notes..."
                            className="min-h-[100px]"
                            defaultValue={subscription?.notes || ""}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label>Start Date (Optional)</Label>
                        <div className="flex gap-2">
                            <input
                                type="hidden"
                                name="start_date"
                                value={startDate ? format(startDate, "yyyy-MM-dd") : ""}
                            />
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !startDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={startDate}
                                        onSelect={setStartDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>

                    {status === "Cancelled" && (
                        <div className="grid gap-2">
                            <Label>Cancellation Date</Label>
                            <div className="flex gap-2">
                                <input
                                    type="hidden"
                                    name="cancellation_date"
                                    value={cancellationDate ? format(cancellationDate, "yyyy-MM-dd") : ""}
                                />
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !cancellationDate && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {cancellationDate ? format(cancellationDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            selected={cancellationDate}
                                            onSelect={setCancellationDate}
                                            initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                    )}

                </CardContent>
                <CardFooter className="flex justify-between">
                    <Link href="/">
                        <Button variant="ghost">Cancel</Button>
                    </Link>
                    <Button type="submit" disabled={isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isEditing ? "Update" : "Save"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
