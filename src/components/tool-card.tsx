import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/icons";

export function ToolCard({
  href,
  kicker,
  title,
  description,
  highlights,
  icon,
}: {
  href: string;
  kicker: string;
  title: string;
  description: string;
  highlights: string[];
  icon: React.ReactNode;
}) {
  return (
    <Link href={href} className="tool-card glass-panel">
      <div className="tool-card__header">
        <span className="tool-card__icon">{icon}</span>
        <span className="tool-card__link">
          立即打开
          <ArrowUpRightIcon className="icon" />
        </span>
      </div>
      <p className="tool-card__kicker">{kicker}</p>
      <h3>{title}</h3>
      <p className="tool-card__description">{description}</p>
      <ul className="pill-row" aria-label={`${title} 特性`}>
        {highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Link>
  );
}
