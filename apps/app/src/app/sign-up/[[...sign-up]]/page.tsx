import { SignUp } from "@clerk/nextjs";
import { SetupChecklist } from "@/components/setup-checklist";
import { getEnvHealthStatus } from "@/lib/dashboard-data";

export default function SignUpPage() {
  const envStatus = getEnvHealthStatus();
  if (!envStatus.clerk) {
    return <SetupChecklist envStatus={envStatus} />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#101010] px-4 py-12">
      <div className="mb-6 text-center">
        <span className="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
          Petal Console
        </span>
        <h1 className="mt-2 text-2xl font-bold text-white">Create your free API key</h1>
      </div>
      <SignUp />
    </div>
  );
}
