"use client";

import { ToolWorkspace } from "./ToolWorkspace";
import { PriceSimulator } from "./PriceSimulator";
import type { ToolDef } from "@/lib/tools";
import type { PlanId } from "@/lib/supabase/types";

export function BusinessWorkspace(props: { tools: readonly ToolDef[]; plan: PlanId; initialToolId?: string; initialPrompt?: string }) {
  return (
    <ToolWorkspace
      module="business"
      {...props}
      extras={[
        {
          id: "simulador-precos",
          name: "Simulador de custos e preços",
          description: "Calcule preço sugerido, margem e ponto de equilíbrio (educativo).",
          icon: "Calculator",
          render: () => <PriceSimulator />,
        },
      ]}
    />
  );
}
