"use client";

import { useDeferredValue, useMemo, useState } from "react";

const presets = [
  {
    label: "邮箱",
    pattern: "[\\w.-]+@[\\w.-]+\\.[A-Za-z]{2,}",
    text: "support@haitool.dev\nhello@example.com\ninvalid@",
    flags: "g",
  },
  {
    label: "URL",
    pattern: "https?:\\/\\/[^\\s]+",
    text: "Docs: https://nextjs.org\nSite: https://haitool.dev/tools",
    flags: "g",
  },
  {
    label: "中国手机号",
    pattern: "1[3-9]\\d{9}",
    text: "咨询热线：13800138000\n备用：19988886666",
    flags: "g",
  },
];

const availableFlags = [
  { key: "g", label: "全局匹配" },
  { key: "i", label: "忽略大小写" },
  { key: "m", label: "多行模式" },
  { key: "s", label: "点号匹配换行" },
  { key: "u", label: "Unicode" },
];

type MatchItem = {
  index: number;
  text: string;
  groups: string[];
};

function escapeHtml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildHighlightedHtml(text: string, matches: MatchItem[]) {
  if (!matches.length) {
    return escapeHtml(text).replaceAll("\n", "<br />");
  }

  let cursor = 0;
  const parts: string[] = [];

  matches.forEach((match) => {
    const safeIndex = Math.max(match.index, cursor);
    const end = safeIndex + match.text.length;

    parts.push(escapeHtml(text.slice(cursor, safeIndex)));
    parts.push(`<mark>${escapeHtml(text.slice(safeIndex, end)) || "&nbsp;"}</mark>`);
    cursor = end;
  });

  parts.push(escapeHtml(text.slice(cursor)));
  return parts.join("").replaceAll("\n", "<br />");
}

function collectMatches(pattern: string, flags: string, text: string) {
  if (!pattern) {
    return {
      error: "",
      matches: [] as MatchItem[],
    };
  }

  try {
    const runtimeFlags = flags.includes("g") ? flags : `${flags}g`;
    const expression = new RegExp(pattern, runtimeFlags);
    const matches: MatchItem[] = [];

    for (const match of text.matchAll(expression)) {
      const value = match[0] ?? "";
      const index = match.index ?? 0;
      matches.push({
        index,
        text: value,
        groups: match.slice(1).filter((item): item is string => item !== undefined),
      });

      if (value === "") {
        expression.lastIndex += 1;
      }
    }

    return {
      error: "",
      matches,
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "正则表达式无效",
      matches: [] as MatchItem[],
    };
  }
}

async function copyText(value: string) {
  if (!value) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function RegexLab() {
  const [pattern, setPattern] = useState(presets[0].pattern);
  const [text, setText] = useState(presets[0].text);
  const [replacement, setReplacement] = useState("[$&]");
  const [flags, setFlags] = useState(presets[0].flags);
  const [copyStatus, setCopyStatus] = useState("");

  const deferredPattern = useDeferredValue(pattern);
  const deferredText = useDeferredValue(text);
  const analysis = useMemo(
    () => collectMatches(deferredPattern, flags, deferredText),
    [deferredPattern, deferredText, flags],
  );

  const replacementPreview = useMemo(() => {
    if (!pattern || analysis.error) {
      return text;
    }

    try {
      const expression = new RegExp(pattern, flags);
      return text.replaceAll(expression, replacement);
    } catch {
      return text;
    }
  }, [analysis.error, flags, pattern, replacement, text]);

  const highlightHtml = useMemo(
    () => buildHighlightedHtml(deferredText, analysis.matches),
    [analysis.matches, deferredText],
  );

  function toggleFlag(nextFlag: string) {
    setFlags((current) =>
      current.includes(nextFlag)
        ? current.replaceAll(nextFlag, "")
        : `${current}${nextFlag}`.split("").sort().join(""),
    );
  }

  async function handleCopy(value: string, label: string) {
    const ok = await copyText(value);
    setCopyStatus(ok ? `${label}已复制` : `复制${label}失败`);
    window.setTimeout(() => setCopyStatus(""), 1600);
  }

  return (
    <section className="tool-layout tool-layout--dense">
      <div className="tool-main glass-panel">
        <div className="tool-main__intro tool-main__intro--dense">
          <div>
            <p className="eyebrow">Regex Sandbox</p>
            <h2>更少滚动，更快验证</h2>
          </div>
          <div className="tool-toolbar">
            <div className="preset-row" aria-label="预设样例">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    setPattern(preset.pattern);
                    setText(preset.text);
                    setFlags(preset.flags);
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="inline-actions">
              <button type="button" className="secondary-button secondary-button--compact" onClick={() => setText("")}>
                清空文本
              </button>
              <button
                type="button"
                className="secondary-button secondary-button--compact"
                onClick={() => handleCopy(replacementPreview, "替换结果")}
              >
                复制替换结果
              </button>
            </div>
          </div>
        </div>

        <div className="field-grid field-grid--compact">
          <label className="field">
            <span>正则表达式</span>
            <input
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              placeholder="例如：\\b\\d{4}-\\d{2}-\\d{2}\\b"
            />
          </label>
          <label className="field">
            <span>替换模板</span>
            <input
              value={replacement}
              onChange={(event) => setReplacement(event.target.value)}
              placeholder="例如：[$1]"
            />
          </label>
        </div>

        <div className="flag-row" role="group" aria-label="Regex flags">
          {availableFlags.map((flag) => {
            const active = flags.includes(flag.key);
            return (
              <button
                key={flag.key}
                type="button"
                className={`flag-toggle${active ? " is-active" : ""}`}
                onClick={() => toggleFlag(flag.key)}
              >
                <strong>{flag.key}</strong>
                <span>{flag.label}</span>
              </button>
            );
          })}
        </div>

        {copyStatus ? <p className="status-banner status-banner--success">{copyStatus}</p> : null}
        {analysis.error ? <p className="status-banner status-banner--error">{analysis.error}</p> : null}

        <div className="lab-grid">
          <label className="field">
            <span>待测试文本</span>
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={12} />
          </label>

          <div className="lab-stack">
            <article className="sub-panel sub-panel--tight">
              <div className="sub-panel__header">
                <h3>高亮结果</h3>
                <span>{analysis.matches.length} 处匹配</span>
              </div>
              <div className="result-surface" dangerouslySetInnerHTML={{ __html: highlightHtml }} />
            </article>

            <article className="sub-panel sub-panel--tight">
              <div className="sub-panel__header">
                <h3>替换预览</h3>
                <span>即时输出</span>
              </div>
              <pre className="result-surface result-surface--plain">{replacementPreview}</pre>
            </article>
          </div>
        </div>
      </div>

      <aside className="tool-side">
        <section className="glass-panel info-panel">
          <div className="sub-panel__header">
            <h3>匹配明细</h3>
            <span>{analysis.matches.length} 项</span>
          </div>
          <div className="match-list">
            {analysis.matches.length ? (
              analysis.matches.map((match, idx) => (
                <article key={`${match.index}-${idx}`} className="match-card">
                  <div className="match-card__meta">
                    <strong>#{idx + 1}</strong>
                    <span>index {match.index}</span>
                  </div>
                  <code>{match.text || "(空匹配)"}</code>
                  <div className="inline-actions inline-actions--compact">
                    <button
                      type="button"
                      className="secondary-button secondary-button--compact"
                      onClick={() => handleCopy(match.text, "匹配文本")}
                    >
                      复制
                    </button>
                    {match.groups.length ? <p>分组：{match.groups.join(" | ")}</p> : <p>无捕获分组</p>}
                  </div>
                </article>
              ))
            ) : (
              <p className="muted-copy">输入表达式后，这里会展示每一段命中的索引与分组信息。</p>
            )}
          </div>
        </section>
      </aside>
    </section>
  );
}
