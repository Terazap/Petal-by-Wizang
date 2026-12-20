import Image from "next/image";
import { AlertTriangle, CheckCircle2, CircleDashed } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { EnvHealthStatus } from "@/lib/dashboard-data";

export function SetupChecklist({ envStatus }: { envStatus: EnvHealthStatus }) {
  const items = [
    {
      label: "Neon Postgres (DATABASE_URL)",
      ready: envStatus.database,
      hint: "Required to store projects, SHA-256 API keys, rules, and check logs.",
      required: true,
    },
    {
      label: "Clerk Auth (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY & CLERK_SECRET_KEY)",
      ready: envStatus.clerk,
      hint: "Required for login, sign-up, and cross-subdomain sessions.",
      required: true,
    },
    {
      label: "Cloudflare KV Sync (CLOUDFLARE_API_TOKEN)",
      ready: envStatus.cloudflareKv,
      hint: "Syncs API key hashes & rule toggles to Workers KV in real time.",
      required: false,
    },
    {
      label: "Dodo Payments (DODO_PAYMENTS_API_KEY & DODO_PRODUCT_*)",
      ready: envStatus.dodo,
      hint: "Required for hosted Pro, Scale, Founding Pass & Setup checkouts.",
      required: false,
    },
  ];

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-16">
      <Card className="border-white/10 bg-[#141418]">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/petal-mark.svg"
              alt="Petal"
              width={28}
              height={35}
              className="h-8 w-auto shrink-0"
            />
            <div>
              <CardTitle className="text-xl text-white">Petal Console Setup</CardTitle>
              <CardDescription className="text-zinc-400">
                Add missing environment variables in <code className="font-mono text-zinc-200">apps/app/.env.local</code> to unlock sign-in and live management.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 rounded-lg border border-white/10 bg-black/30 p-3.5"
            >
              {item.ready ? (
                <CheckCircle2 className="text-primary mt-0.5 size-4 shrink-0" />
              ) : item.required ? (
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />
              ) : (
                <CircleDashed className="mt-0.5 size-4 shrink-0 text-zinc-500" />
              )}
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-white">
                  {item.label}{" "}
                  {item.required && !item.ready && (
                    <span className="ml-1 text-xs text-amber-400">(Required)</span>
                  )}
                </div>
                <p className="text-xs text-zinc-400">{item.hint}</p>
              </div>
            </div>
          ))}
          <p className="pt-2 text-xs text-zinc-500">
            See <code className="font-mono text-zinc-300">apps/app/.env.example</code> for the full key list.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
