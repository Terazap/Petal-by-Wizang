import { SignUp } from "@clerk/nextjs";
import { SetupChecklist } from "@/components/setup-checklist";
import { getEnvHealthStatus } from "@/lib/dashboard-data";

export default function SignUpPage() {
  const envStatus = getEnvHealthStatus();
  if (!envStatus.clerk) {
    return <SetupChecklist envStatus={envStatus} />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sidebar px-4 py-12">
      <div className="mb-6 text-center">
        <p className="text-sm font-medium text-zinc-400">Petal</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
          Create your free account
        </h1>
      </div>
      <SignUp />
    </div>
  );
}
