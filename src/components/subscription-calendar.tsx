"use client";

import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { format, getDate, getMonth, isSameDay, differenceInMonths, differenceInYears } from "date-fns";

type Subscription = {
    id: string;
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
};

export function SubscriptionCalendar({ subscriptions }: { subscriptions: Subscription[] }) {
    const [date, setDate] = useState<Date | undefined>(new Date());

    // Function to check if a specific date has any payments
    const getPaymentsForDate = (targetDate: Date) => {
        return subscriptions.filter((sub) => {
            if (!sub.next_payment_date) return false;
            const nextDate = new Date(sub.next_payment_date);

            // If the target date is before the next payment date, generally we might not show it 
            // unless we calculate backwards. For simplicity, let's assume we project forward 
            // or if it's strictly the next payment date.
            // Actually, usually we want to see past recurrence too if it's active.
            // But let's stick to: matches if (target - next) % frequency == 0

            // Simplified check:
            // 1. Must be >= start_date (if exists) -> simplified ignore for now
            // 2. Must be < cancellation_date (if exists) -> simplified ignore for now

            // Allow matching past dates based on recurrence from next_payment_date? 
            // Or just project from next_payment_date?
            // If next_payment_date is in the future, how do we show today's payment?
            // Usually next_payment_date is updated *after* payment. 
            // So if today is payment day, next_payment_date should be today (until processed).

            // Logic:
            // We align everything to next_payment_date.
            // If targetDate == nextDate -> Match.
            // If targetDate > nextDate -> Check recurrence.
            // If targetDate < nextDate -> Check recurrence backwards?

            const frequency = sub.frequency || 1;

            if (sub.cycle === "Monthly") {
                const diff = differenceInMonths(targetDate, nextDate);
                // We also need to check if the day matches.
                // Note: This is a simple check, doesn't handle month end shifts perfectly yet.
                const isSameDayOfMonth = getDate(targetDate) === getDate(nextDate);

                return isSameDayOfMonth && (diff % frequency === 0);
            } else if (sub.cycle === "Yearly") {
                const diff = differenceInYears(targetDate, nextDate);
                const isSameMonthAndDay = getDate(targetDate) === getDate(nextDate) &&
                    getMonth(targetDate) === getMonth(nextDate);

                return isSameMonthAndDay && (diff % frequency === 0);
            }
            return false;
        });
    };

    const selectedDatePayments = date ? getPaymentsForDate(date) : [];

    // Create a modifier for days with payments
    const hasPayment = (day: Date) => {
        return getPaymentsForDate(day).length > 0;
    };

    const formatCycle = (sub: Subscription) => {
        const frequency = sub.frequency || 1;
        if (frequency === 1) return sub.cycle;
        return `Every ${frequency} ${sub.cycle === 'Monthly' ? 'Months' : 'Years'}`;
    };

    return (
        <div className="flex flex-col md:flex-row gap-4">
            <Card className="flex-1">
                <CardHeader>
                    <CardTitle>Payment Schedule</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="rounded-md border"
                        modifiers={{ hasPayment }}
                        modifiersStyles={{
                            hasPayment: {
                                fontWeight: "bold",
                                textDecoration: "underline",
                                color: "var(--primary)",
                            },
                        }}
                    />
                </CardContent>
            </Card>

            <Card className="flex-1">
                <CardHeader>
                    <CardTitle>
                        Payments on {date ? format(date, "MMMM do, yyyy") : "Select a date"}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {selectedDatePayments.length === 0 ? (
                        <p className="text-muted-foreground text-sm">No payments scheduled for this day.</p>
                    ) : (
                        <div className="space-y-4">
                            {selectedDatePayments.map(sub => (
                                <div key={sub.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                    <div>
                                        <p className="font-medium">{sub.name}</p>
                                        <div className="flex gap-2">
                                            <Badge variant="secondary" className="text-[10px] px-1 py-0">{sub.category}</Badge>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">
                                            {sub.currency === "JPY" ? "¥" : "$"}{sub.price.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{formatCycle(sub)}</p>
                                    </div>
                                </div>
                            ))}
                            <div className="pt-4 border-t mt-4">
                                <div className="flex justify-between font-bold">
                                    <span>Total</span>
                                    <span>
                                        ¥{selectedDatePayments.reduce((sum, s) => {
                                            let price = Number(s.price);
                                            if (s.currency === 'USD') price *= 150; // Mock rate
                                            return sum + price;
                                        }, 0).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
