import { AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ToolWorkspace } from "./ToolWorkspace";
import { BusinessWorkspace } from "./BusinessWorkspace";
import { getPlanInfo } from "@/lib/data";
import { isAIConfigured } from "@/lib/ai/provider";
import { MODULES, toolsByModule, type ToolModule } from "@/lib/tools";

export async function ModulePage({
  module,
  searchParams,
  note,
}: {
  module: ToolModule;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  note?: string;
}) {
  const sp = await searchParams;
  const plan = await getPlanInfo();
  const meta = MODULES.find((m) => m.id === module)!;
  const tools = toolsByModule(module);
  const initialToolId = typeof sp.tool === "string" ? sp.tool : undefined;
  const initialPrompt = typeof sp.prompt === "string" ? sp.prompt.slice(0, 8000) : undefined;
  const props = { tools, plan: plan.plan, initialToolId, initialPrompt };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <PageHeader title={meta.name} description={meta.description} icon={<Icon name={meta.icon} />} />
      {note && <p className="-mt-3 mb-6 max-w-3xl text-sm text-muted">{note}</p>}
      {!isAIConfigured() && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          A IA ainda não foi configurada pelo administrador. As ferramentas de geração exibirão um aviso até que o provider seja configurado.
        </div>
      )}
      {module === "business" ? <BusinessWorkspace {...props} /> : <ToolWorkspace module={module} {...props} />}
    </div>
  );
}
