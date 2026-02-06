import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, CreditCard, Calendar as CalendarIcon, ArrowUpRight } from "lucide-react";
import Link from 'next/link';
import { redirect } from "next/navigation";
import { SubscriptionActions } from "@/components/subscription-actions";
import { SubscriptionCalendar } from "@/components/subscription-calendar";

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: subscriptions } = await supabase
    .from("subscriptions")
    .select("*")
    .order("next_payment_date", { ascending: true });

  const safeSubscriptions = subscriptions || [];

  const activeSubscriptions = safeSubscriptions.filter(s => s.status !== 'Cancelled');

  // Calculation
  const monthlyTotal = activeSubscriptions
    .filter((s) => s.currency === "JPY")
    .reduce((sum, s) => {
      const frequency = s.frequency || 1;
      if (s.cycle === "Monthly") {
        return sum + (Number(s.price) / frequency);
      } else if (s.cycle === "Yearly") {
        return sum + (Number(s.price) / frequency / 12);
      }
      return sum;
    }, 0);

  // USD to JPY (Approx 150) - In future this should be dynamic
  const usdTotal = activeSubscriptions
    .filter((s) => s.currency === "USD")
    .reduce((sum, s) => {
      const frequency = s.frequency || 1;
      if (s.cycle === "Monthly") {
        return sum + (Number(s.price) / frequency);
      } else if (s.cycle === "Yearly") {
        return sum + (Number(s.price) / frequency / 12);
      }
      return sum;
    }, 0) * 150;

  const totalMonthly = monthlyTotal + usdTotal;

  // Yearly Estimate: (Monthly * 12) 
  // Simplified: Just project the monthly total to yearly
  const yearlyEstimate = totalMonthly * 12;

  const formatCycle = (sub: any) => {
    const frequency = sub.frequency || 1;
    const cycle = sub.cycle;
    if (frequency === 1) {
      return cycle;
    }
    return `Every ${frequency} ${cycle === 'Monthly' ? 'Months' : 'Years'}`;
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">

        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <span className="p-1 bg-primary text-primary-foreground rounded-md">SB</span> SubscBoard
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/subscriptions/new">
              <Button size="sm" className="h-8 gap-1">
                <Plus className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Subscription</span>
              </Button>
            </Link>
            <div className="text-sm text-muted-foreground mr-2">
              {user.email}
            </div>
          </div>
        </header>

        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">

          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">¥{Math.round(totalMonthly).toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Approx. estimate (Active only)
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeSubscriptions.length}</div>
                <p className="text-xs text-muted-foreground">
                  Total active items
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Yearly Estimate</CardTitle>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">¥{Math.round(yearlyEstimate).toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  Projected from monthly
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="list" className="w-full">
            <div className="flex items-center">
              <TabsList>
                <TabsTrigger value="list">List View</TabsTrigger>
                <TabsTrigger value="calendar">Calendar</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="list">
              <Card>
                <CardHeader>
                  <CardTitle>Subscriptions</CardTitle>
                  <CardDescription>
                    Manage your monthly and yearly subscriptions.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="hidden md:table-cell">Cycle</TableHead>
                        <TableHead className="hidden md:table-cell">Next Payment</TableHead>
                        <TableHead>
                          <span className="sr-only">Actions</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {safeSubscriptions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                            No subscriptions found. Click "Add Subscription" to start.
                          </TableCell>
                        </TableRow>
                      ) : (
                        safeSubscriptions.map((sub) => (
                          <TableRow key={sub.id}>
                            <TableCell className="font-medium">
                              <div>
                                {sub.url ? (
                                  <a href={sub.url} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                                    {sub.name}
                                    <ArrowUpRight className="h-3 w-3 opacity-50" />
                                  </a>
                                ) : (
                                  sub.name
                                )}
                              </div>
                              <div className="hidden text-xs text-muted-foreground md:inline-flex ml-2">
                                <Badge variant="secondary" className="text-[10px] px-1 py-0">{sub.category}</Badge>
                              </div>
                              {sub.notes && (
                                <div className="text-xs text-muted-foreground mt-1 line-clamp-1 max-w-[200px]">
                                  {sub.notes}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={sub.status === 'Cancelled' ? 'secondary' : 'outline'} className={sub.status === 'Cancelled' ? 'text-muted-foreground' : 'border-green-500 text-green-500'}>
                                {sub.status || 'Active'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {sub.currency === "JPY" ? "¥" : "$"}{Number(sub.price).toLocaleString()}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              {formatCycle(sub)}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              {sub.next_payment_date}
                            </TableCell>
                            <TableCell>
                              <SubscriptionActions id={sub.id} />
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="calendar">
              <SubscriptionCalendar subscriptions={activeSubscriptions} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
