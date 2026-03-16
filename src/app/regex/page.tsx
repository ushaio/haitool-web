import { RegexLab } from "@/components/regex-lab";
import { SiteShell } from "@/components/site-shell";

export default function RegexPage() {
  return (
    <SiteShell
      title="正则工具"
      subtitle="输入表达式、文本和替换模板，实时查看匹配结果、替换预览，以及每一段命中的索引与分组。"
      ctaHref="/tools"
      ctaLabel="返回工具工作台"
    >
      <RegexLab />
    </SiteShell>
  );
}
