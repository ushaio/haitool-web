import { SiteShell } from "@/components/site-shell";
import { TimestampLab } from "@/components/timestamp-lab";

export default function TimestampPage() {
  return (
    <SiteShell
      title="时间戳工具"
      subtitle="快速完成时间戳与日期之间的双向转换，适合排错、接口联调和处理日志时间。"
      ctaHref="/tools"
      ctaLabel="返回工具工作台"
    >
      <TimestampLab />
    </SiteShell>
  );
}
