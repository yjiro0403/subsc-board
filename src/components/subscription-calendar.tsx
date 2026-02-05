"use client";

import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { format, getDate, getMonth, isSameDay, setDate, setMonth, setYear } from "date-fns";

type Subscription = {
    id: string;
    name: string;
    price: number;
    currency: string;
    cycle: string;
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
            const subDate = new Date(sub.next_payment_date);

            if (sub.cycle === "Monthly") {
                // Match day of month
                // Handle edge cases like 31st in Feb? For now simple matching.
                return getDate(targetDate) === getDate(subDate);
            } else if (sub.cycle === "Yearly") {
                // Match day and month
                return (
                    getDate(targetDate) === getDate(subDate) &&
                    getMonth(targetDate) === getMonth(subDate)
                );
            }
            return false;
        });
    };

    const selectedDatePayments = date ? getPaymentsForDate(date) : [];

    // Create a modifier for days with payments
    const hasPayment = (day: Date) => {
        return getPaymentsForDate(day).length > 0;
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
                                        <Badge variant="secondary" className="text-[10px] px-1 py-0">{sub.category}</Badge>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">
                                            {sub.currency === "JPY" ? "¥" : "$"}{sub.price.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{sub.cycle}</p>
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
