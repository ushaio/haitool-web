import Link from "next/link";
import { CheckBadgeIcon } from "@/components/icons";
import { SiteShell } from "@/components/site-shell";
import { toolDefinitions } from "@/lib/tools";

const platformStats = [
  { value: "2", label: "已上线工具" },
  { value: "Workbench", label: "独立工具工作台" },
  { value: "Responsive", label: "响应式体验" },
];

const valuePoints = [
  "首页只承担品牌介绍、平台价值和入口引导，不再把所有工具内容堆在同一页面里。",
  "工具统一沉淀到工作台页面，后续新增 JSON、编码、颜色等工具时结构不会混乱。",
  "每个工具依然保留独立详情页，方便深度使用，也更利于后续导航与 SEO 扩展。",
];

export default function HomePage() {
  const featuredTools = toolDefinitions.slice(0, 2);

  return (
    <SiteShell
      title="让在线工具平台更像产品，而不是一串平铺的功能入口。"
      subtitle="首页负责建立品牌感和路径认知，进入工具区后再切换到独立工作台统一浏览全部工具，最后按需进入具体工具页面。"
      ctaHref="/tools"
      ctaLabel="进入工具工作台"
    >
      <section className="hero-grid">
        <article className="hero-copy">
          <div className="hero-copy__badge">
            <span className="status-dot" />
            HaiTool Platform v1
          </div>
          <h2>先看平台，再进工作台，再打开具体工具。</h2>
          <p>
            这版把内容层级重新梳理为三层：首页讲清楚平台定位，工作台集中展示工具清单，具体工具页承担实际操作。视觉上更清爽，路径上也更符合真实使用习惯。
          </p>
          <div className="hero-copy__actions">
            <Link href="/tools" className="primary-button">
              打开工具工作台
            </Link>
            <Link href="/regex" className="secondary-button">
              直接体验正则工具
            </Link>
          </div>
          <ul className="hero-metrics" aria-label="平台特性">
            {platformStats.map((item) => (
              <li key={item.label} className="glass-panel">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </article>

        <aside className="hero-stage glass-panel">
          <div className="hero-stage__surface">
            <div className="hero-stage__toolbar">
              <span />
              <span />
              <span />
            </div>
            <div className="hero-stage__stack">
              <article className="hero-stage__callout">
                <small>Platform Flow</small>
                <strong>首页 → 工作台 → 工具页</strong>
                <p>把“介绍”和“操作”拆开后，首页更轻，工作台也更像真正的工具中控台。</p>
              </article>
              <div className="hero-stage__mini-grid">
                {featuredTools.map((tool) => (
                  <Link key={tool.href} href={tool.href} className="hero-mini-card">
                    <div className="hero-mini-card__top">
                      <span className="tool-card__icon">{tool.icon}</span>
                      <span className="hero-mini-card__status">{tool.status}</span>
                    </div>
                    <strong>{tool.title}</strong>
                    <p>{tool.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section className="section-block section-block--split">
        <article className="glass-panel narrative-card">
          <p className="eyebrow">Platform Direction</p>
          <h2>新的信息架构更适合工具平台继续增长</h2>
          <p>
            工作台会成为所有工具的集中目录、分类入口和状态看板，首页则专注表达品牌和路线。这样不仅页面更好看，也让后续扩展不会打破已有结构。
          </p>
        </article>
        <article className="glass-panel checklist-card">
          <div className="section-heading section-heading--compact">
            <p className="eyebrow">Why This Works</p>
            <h2>这次调整解决的问题</h2>
          </div>
          <ul className="check-list">
            {valuePoints.map((item) => (
              <li key={item}>
                <CheckBadgeIcon className="icon" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <p className="eyebrow">Next Step</p>
          <h2>从首页进入工具工作台</h2>
          <p>工作台会集中展示当前全部工具、上线状态和核心能力，再从那里进入具体工具页开始操作。</p>
        </div>
        <div className="cta-banner glass-panel">
          <div>
            <strong>工具平台已经拆分成更清晰的浏览路径。</strong>
            <p>首页负责第一印象，工作台负责查找工具，工具页负责真正使用。</p>
          </div>
          <Link href="/tools" className="primary-button">
            前往工作台
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
