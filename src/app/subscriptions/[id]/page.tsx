
import { createClient } from "@/lib/supabase/server";
import { SubscriptionForm } from "@/components/subscription-form";
import { notFound, redirect } from "next/navigation";

export default async function EditSubscriptionPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: subscription } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("id", id)
        .single();

    if (!subscription) {
        notFound();
    }

    // Ensure this user owns the subscription (Security check)
    if (subscription.user_id !== user.id) {
        notFound();
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
            <SubscriptionForm subscription={subscription} isEditing={true} />
        </div>
    );
}
