"use client";

import { useEffect, useId, useMemo, useState } from "react";

const defaultCode = `flowchart TD
    A[开始] --> B{是否有 Mermaid 文本?}
    B -->|有| C[粘贴到左侧编辑器]
    B -->|没有| D[点击预设样例]
    C --> E[右侧实时预览]
    D --> E
    E --> F[导出 SVG 或 PNG]`;

const presets = [
  {
    label: "流程图",
    code: defaultCode,
  },
  {
    label: "时序图",
    code: `sequenceDiagram
    participant User as 用户
    participant App as 工具平台
    participant Export as 导出模块
    User->>App: 粘贴 Mermaid 文本
    App->>App: 实时渲染图表
    User->>Export: 点击导出 PNG
    Export-->>User: 下载图片`,
  },
  {
    label: "状态图",
    code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Editing: 输入 Mermaid
    Editing --> Previewing: 解析成功
    Editing --> Error: 语法错误
    Error --> Editing: 修改源码
    Previewing --> Exporting: 点击导出
    Exporting --> [*]`,
  },
];

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function MermaidLab() {
  const [code, setCode] = useState(defaultCode);
  const [svgMarkup, setSvgMarkup] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isRendering, setIsRendering] = useState(true);
  const renderId = useId().replaceAll(":", "");

  const lineCount = useMemo(() => code.split("\n").length, [code]);

  useEffect(() => {
    let active = true;

    async function renderDiagram() {
      setIsRendering(true);
      setError("");

      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: "default",
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
        });

        const { svg } = await mermaid.render(`mermaid-${renderId}`, code);
        if (active) {
          setSvgMarkup(svg);
        }
      } catch (err) {
        if (active) {
          setSvgMarkup("");
          setError(err instanceof Error ? err.message : "Mermaid 语法解析失败");
        }
      } finally {
        if (active) {
          setIsRendering(false);
        }
      }
    }

    const handle = window.setTimeout(renderDiagram, 180);
    return () => {
      active = false;
      window.clearTimeout(handle);
    };
  }, [code, renderId]);

  async function pushStatus(message: string) {
    setStatus(message);
    window.setTimeout(() => setStatus(""), 1600);
  }

  async function handleCopySource() {
    const ok = await copyText(code);
    pushStatus(ok ? "源码已复制" : "复制源码失败");
  }

  function handleExportSvg() {
    if (!svgMarkup) {
      return;
    }

    downloadBlob(new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" }), "mermaid-diagram.svg");
    pushStatus("SVG 已导出");
  }

  function handleExportPng() {
    if (!svgMarkup) {
      return;
    }

    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgMarkup, "image/svg+xml");
    const svgElement = svgDoc.documentElement;
    const width = Number(svgElement.getAttribute("width")) || 1200;
    const height = Number(svgElement.getAttribute("height")) || 800;
    const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width * 2;
      canvas.height = height * 2;
      const context = canvas.getContext("2d");

      if (context) {
        context.setTransform(2, 0, 0, 2, 0, 0);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (blob) {
            downloadBlob(blob, "mermaid-diagram.png");
            pushStatus("PNG 已导出");
          }
        }, "image/png");
      }

      URL.revokeObjectURL(url);
    };

    image.src = url;
  }

  return (
    <section className="tool-layout tool-layout--single">
      <div className="tool-main glass-panel">
        <div className="tool-main__intro tool-main__intro--dense">
          <div>
            <p className="eyebrow">Mermaid Editor</p>
            <h2>贴源码，马上看图</h2>
          </div>
          <div className="tool-toolbar">
            <div className="preset-row">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="preset-chip"
                  onClick={() => setCode(preset.code)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="inline-actions">
              <button type="button" className="secondary-button secondary-button--compact" onClick={handleCopySource}>
                复制源码
              </button>
              <button type="button" className="secondary-button secondary-button--compact" onClick={handleExportSvg}>
                导出 SVG
              </button>
              <button type="button" className="primary-button primary-button--compact" onClick={handleExportPng}>
                导出 PNG
              </button>
            </div>
          </div>
        </div>

        {status ? <p className="status-banner status-banner--success">{status}</p> : null}
        {error ? <p className="status-banner status-banner--error">{error}</p> : null}

        <div className="editor-grid">
          <label className="field">
            <span>Mermaid 文本</span>
            <textarea
              className="editor-textarea"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              rows={20}
              spellCheck={false}
              placeholder="在这里粘贴 Mermaid 文本"
            />
          </label>

          <section className="sub-panel preview-panel">
            <div className="sub-panel__header">
              <h3>实时预览</h3>
              <span>{lineCount} 行</span>
            </div>
            <div className="mermaid-preview">
              {isRendering ? <p className="muted-copy">正在渲染图表...</p> : null}
              {!isRendering && !error && svgMarkup ? (
                <div className="mermaid-preview__canvas" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
              ) : null}
              {!isRendering && !error && !svgMarkup ? <p className="muted-copy">等待 Mermaid 输出...</p> : null}
            </div>
          </section>
        </div>

        <div className="notes-grid">
          <section className="info-panel">
            <h3>使用方式</h3>
            <ul className="bullet-list">
              <li>把 Mermaid 源码粘贴到左侧编辑区，右侧会自动实时渲染。</li>
              <li>支持流程图、时序图、状态图等常见 Mermaid 语法。</li>
              <li>渲染完成后可直接导出为 SVG 或 PNG 图片格式。</li>
            </ul>
          </section>
          <section className="info-panel">
            <h3>效率提示</h3>
            <ul className="bullet-list">
              <li>先用预设样例确认格式，再替换成自己的文本会更快。</li>
              <li>导出 SVG 适合继续编辑，导出 PNG 适合直接发文档或聊天。</li>
              <li>如果语法有误，页面会即时显示 Mermaid 的错误信息。</li>
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
