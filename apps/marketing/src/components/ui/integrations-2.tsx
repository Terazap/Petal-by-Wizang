import {
  Bot,
  Braces,
  Code2,
  Cpu,
  Globe,
  Layers,
  Server,
  Sparkles,
  Terminal,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";

const integrations = [
  { name: "OpenAI", icon: Sparkles },
  { name: "Anthropic", icon: Bot },
  { name: "Gemini", icon: Cpu },
  { name: "Groq", icon: Zap },
  { name: "Next.js", icon: Globe },
  { name: "Node.js", icon: Server },
  { name: "Express", icon: Layers },
  { name: "Hono", icon: Webhook },
  { name: "Python", icon: Code2 },
  { name: "FastAPI", icon: Workflow },
  { name: "Go", icon: Braces },
  { name: "REST / cURL", icon: Terminal },
];

export default function Integrations2() {
  return (
    <section className="w-full bg-[#101010] py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-flow-row-dense grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-4">
          {integrations.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="flex h-24 items-center justify-center gap-2.5 bg-[#141418] text-zinc-300 transition-colors hover:bg-[#19191f] hover:text-white sm:h-28"
              >
                <Icon className="text-primary/80 size-5" />
                <span className="text-sm font-medium sm:text-base">{item.name}</span>
              </div>
            );
          })}

          <div className="relative col-span-2 row-span-2 flex flex-col items-center justify-center overflow-hidden bg-[#101014] p-8 text-center sm:col-span-3 lg:col-span-2">
            <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.035)_0px,rgba(255,255,255,0.035)_1px,transparent_1px,transparent_10px)]" />
            <div className="relative z-10 max-w-xs space-y-2">
              <h3 className="text-lg leading-snug font-semibold text-white sm:text-xl">
                Works with any AI model and backend
              </h3>
              <p className="text-sm text-zinc-400">
                Your provider keys stay on your server. Call Petal with standard HTTP POST.
              </p>
            </div>
          </div>

          {integrations.slice(5).map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="flex h-24 items-center justify-center gap-2.5 bg-[#141418] text-zinc-300 transition-colors hover:bg-[#19191f] hover:text-white sm:h-28"
              >
                <Icon className="text-primary/80 size-5" />
                <span className="text-sm font-medium sm:text-base">{item.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
