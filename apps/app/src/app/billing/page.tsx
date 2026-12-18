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
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Billing &amp; Quotas
            </h1>
            <p className="text-sm text-zinc-400">
              Global tax-handled checkouts powered by Dodo Payments. Upgrades raise your Cloudflare KV limit instantly.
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
        </div>
      )}
    </ProtectedDashboard>
  );
}
