"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ToolCategoryKey, ToolDefinition } from "@/lib/tools";
import { toolCategories } from "@/lib/tools";

export function ToolsWorkbench({ tools }: { tools: ToolDefinition[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<ToolCategoryKey | "all">("all");

  const filteredTools = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return tools.filter((tool) => {
      const categoryMatched = activeCategory === "all" || tool.category === activeCategory;
      const keywordMatched =
        !keyword ||
        [tool.title, tool.kicker, tool.description, ...tool.highlights]
          .join(" ")
          .toLowerCase()
          .includes(keyword);

      return categoryMatched && keywordMatched;
    });
  }, [activeCategory, query, tools]);

  const groupedTools = useMemo(() => {
    return toolCategories
      .map((category) => ({
        ...category,
        tools: filteredTools.filter((tool) => tool.category === category.key),
      }))
      .filter((category) => category.tools.length > 0);
  }, [filteredTools]);

  return (
    <section className="workbench-app glass-panel">
      <div className="workbench-app__topbar">
        <div className="workbench-app__intro">
          <p className="eyebrow">Tool Workspace</p>
          <h2>工具工作台</h2>
          <p>按分类浏览工具，先筛选再进入，后续工具继续增加时也能保持清晰。</p>
        </div>
        <label className="field workbench-app__search">
          <span>搜索工具</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="输入工具名或关键词，例如 mermaid / 时间 / 正则"
          />
        </label>
      </div>

      <div className="category-bar" role="tablist" aria-label="工具分类">
        <button
          type="button"
          className={`category-chip${activeCategory === "all" ? " is-active" : ""}`}
          onClick={() => setActiveCategory("all")}
        >
          全部
          <span>{tools.length}</span>
        </button>
        {toolCategories.map((category) => {
          const count = tools.filter((tool) => tool.category === category.key).length;
          return (
            <button
              key={category.key}
              type="button"
              className={`category-chip${activeCategory === category.key ? " is-active" : ""}`}
              onClick={() => setActiveCategory(category.key)}
            >
              {category.label}
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="workbench-groups">
        {groupedTools.map((group) => (
          <section key={group.key} className="workbench-group">
            <div className="workbench-group__header">
              <div>
                <h3>{group.label}</h3>
                <p>{group.description}</p>
              </div>
              <span>{group.tools.length} 个工具</span>
            </div>
            <div className="compact-tool-grid">
              {group.tools.map((tool) => (
                <Link key={tool.href} href={tool.href} className="compact-tool-card">
                  <span className="compact-tool-card__icon">{tool.icon}</span>
                  <div className="compact-tool-card__body">
                    <div className="compact-tool-card__title">
                      <strong>{tool.title}</strong>
                      <small>{tool.kicker}</small>
                    </div>
                    <p>{tool.description}</p>
                    <div className="compact-tool-card__meta">
                      <span className="compact-tool-card__status">{tool.status}</span>
                      <span>{tool.highlights[0]}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {!groupedTools.length ? (
          <div className="empty-state glass-panel">
            <strong>没有找到匹配的工具</strong>
            <p>可以试试“时间”“流程图”“正则”这类更短的关键词。</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
