import { BillingClient } from "@/components/billing-client";
import { ProtectedDashboard } from "@/components/protected-dashboard";

interface PageProps {
  searchParams: Promise<{
    projectId?: string;
    plan?: string;
    checkout?: string;
  }>;
}

export default async function BillingPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <ProtectedDashboard projectId={sp.projectId}>
      {({ user, usage, envStatus }) => (
        <>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">Billing</h1>
            <p className="text-sm text-zinc-400">
              Manage your plan and monthly usage. Taxes and invoices are handled at checkout.
            </p>
          </div>
          <BillingClient
            currentPlan={user.plan}
            checksCount={usage.checks_count}
            monthlyLimit={user.monthly_check_limit}
            highlightedPlan={sp.plan}
            checkoutSuccess={sp.checkout === "success"}
            dodoConfigured={envStatus.dodo}
          />
        </>
      )}
    </ProtectedDashboard>
  );
}
