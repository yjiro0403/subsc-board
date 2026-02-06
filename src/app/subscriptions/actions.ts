"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createSubscription(formData: FormData) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const name = formData.get("name") as string;
    const price = formData.get("price") as string;
    const currency = formData.get("currency") as string;
    const cycle = formData.get("cycle") as string;
    const frequency = formData.get("frequency") as string;
    const nextPaymentDate = formData.get("next_payment_date") as string;
    const category = formData.get("category") as string;
    const status = formData.get("status") as string;
    const startDate = formData.get("start_date") as string;
    const cancellationDate = formData.get("cancellation_date") as string;
    const notes = formData.get("notes") as string;
    const url = formData.get("url") as string;

    const { error } = await supabase.from("subscriptions").insert({
        user_id: user.id,
        name,
        price: Number(price),
        currency,
        cycle,
        frequency: Number(frequency) || 1,
        next_payment_date: nextPaymentDate || null,
        category: category || "Other",
        status: status || "Active",
        start_date: startDate || null,
        cancellation_date: cancellationDate || null,
        notes: notes || null,
        url: url || null,
    });

    if (error) {
        console.error("Error creating subscription:", error);
    }

    revalidatePath("/");
    redirect("/");
}

export async function updateSubscription(formData: FormData) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const id = formData.get("id") as string;
    const name = formData.get("name") as string;
    const price = formData.get("price") as string;
    const currency = formData.get("currency") as string;
    const cycle = formData.get("cycle") as string;
    const frequency = formData.get("frequency") as string;
    const nextPaymentDate = formData.get("next_payment_date") as string;
    const category = formData.get("category") as string;
    const status = formData.get("status") as string;
    const startDate = formData.get("start_date") as string;
    const cancellationDate = formData.get("cancellation_date") as string;
    const notes = formData.get("notes") as string;
    const url = formData.get("url") as string;

    const { error } = await supabase
        .from("subscriptions")
        .update({
            name,
            price: Number(price),
            currency,
            cycle,
            frequency: Number(frequency) || 1,
            next_payment_date: nextPaymentDate || null,
            category: category || "Other",
            status: status || "Active",
            start_date: startDate || null,
            cancellation_date: cancellationDate || null,
            notes: notes || null,
            url: url || null,
        })
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) {
        console.error("Error updating subscription:", error);
    }

    revalidatePath("/");
    redirect("/");
}

export async function deleteSubscription(id: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { error } = await supabase
        .from("subscriptions")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) {
        console.error("Error deleting subscription:", error);
    }

    revalidatePath("/");
}
