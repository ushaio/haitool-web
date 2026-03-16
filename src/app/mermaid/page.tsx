import { MermaidLab } from "@/components/mermaid-lab";
import { SiteShell } from "@/components/site-shell";

export default function MermaidPage() {
  return (
    <SiteShell
      title="Mermaid 流程图"
      subtitle="粘贴 Mermaid 文本，右侧实时预览图表，并支持一键导出为 SVG 或 PNG 图片。"
      ctaHref="/tools"
      ctaLabel="返回工具工作台"
    >
      <MermaidLab />
    </SiteShell>
  );
}
