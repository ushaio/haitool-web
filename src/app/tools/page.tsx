import { SiteShell } from "@/components/site-shell";
import { ToolsWorkbench } from "@/components/tools-workbench";
import { toolDefinitions } from "@/lib/tools";

export default function ToolsPage() {
  return (
    <SiteShell
      title="工具工作台"
      subtitle="这里不再强调展示感，而是优先保证查找效率。先按分类筛选，再快速进入需要的工具。"
      ctaHref="/regex"
      ctaLabel="进入最近工具"
    >
      <ToolsWorkbench tools={toolDefinitions} />
    </SiteShell>
  );
}
