import Link from "next/link";
import { ArrowUpRightIcon, SparkGridIcon } from "@/components/icons";

type NavItem = {
  href: string;
  label: string;
};

const navItems: NavItem[] = [
  { href: "/", label: "首页" },
  { href: "/tools", label: "工作台" },
  { href: "/regex", label: "正则工具" },
  { href: "/timestamp", label: "时间戳工具" },
  { href: "/mermaid", label: "Mermaid 图表" },
];

export function SiteShell({
  children,
  title,
  subtitle,
  ctaHref = "/tools",
  ctaLabel = "进入工具工作台",
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="site-frame">
      <div className="site-background" aria-hidden="true">
        <div className="site-background__glow site-background__glow--left" />
        <div className="site-background__glow site-background__glow--right" />
        <div className="site-background__grid" />
      </div>
      <div className="site-content">
        <header className="topbar glass-panel">
          <Link href="/" className="brand-mark">
            <span className="brand-mark__icon">
              <SparkGridIcon className="icon" />
            </span>
            <span>
              <strong>HaiTool</strong>
              <small>Web Utility Platform</small>
            </span>
          </Link>
          <nav className="topbar__nav" aria-label="Primary">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="nav-link">
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="topbar__cta" href={ctaHref}>
            {ctaLabel}
            <ArrowUpRightIcon className="icon" />
          </Link>
        </header>
        {(title || subtitle) && (
          <section className="page-intro">
            {title ? <p className="eyebrow">精选在线工具</p> : null}
            {title ? <h1>{title}</h1> : null}
            {subtitle ? <p className="page-intro__copy">{subtitle}</p> : null}
          </section>
        )}
        {children}
      </div>
    </div>
  );
}
