"use client";

import { useMemo, useState } from "react";

type Unit = "seconds" | "milliseconds";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function toDateTimeLocalValue(date: Date) {
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60_000);
  return localDate.toISOString().slice(0, 19);
}

function relativeLabel(date: Date) {
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  const units = [
    { label: "天", value: 86_400_000 },
    { label: "小时", value: 3_600_000 },
    { label: "分钟", value: 60_000 },
    { label: "秒", value: 1_000 },
  ];

  for (const unit of units) {
    if (abs >= unit.value) {
      const amount = Math.round(abs / unit.value);
      return diff >= 0 ? `${amount}${unit.label}后` : `${amount}${unit.label}前`;
    }
  }

  return "刚刚";
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function TimestampLab() {
  const now = Date.now();
  const [unit, setUnit] = useState<Unit>("milliseconds");
  const [timestampInput, setTimestampInput] = useState(String(now));
  const [dateInput, setDateInput] = useState(toDateTimeLocalValue(new Date(now)));
  const [copyStatus, setCopyStatus] = useState("");

  const timestampResult = useMemo(() => {
    const numeric = Number(timestampInput.trim());
    if (!timestampInput.trim()) {
      return { error: "", date: null as Date | null };
    }

    if (!Number.isFinite(numeric)) {
      return { error: "请输入有效的数字时间戳", date: null as Date | null };
    }

    const normalized = unit === "seconds" ? numeric * 1000 : numeric;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
      return { error: "时间戳超出可解析范围", date: null as Date | null };
    }

    return { error: "", date };
  }, [timestampInput, unit]);

  const dateResult = useMemo(() => {
    if (!dateInput) {
      return { error: "", date: null as Date | null };
    }

    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
      return { error: "请输入有效日期", date: null as Date | null };
    }

    return { error: "", date };
  }, [dateInput]);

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
            <p className="eyebrow">Timestamp Converter</p>
            <h2>秒、毫秒与可读日期的快速互转</h2>
          </div>
          <div className="tool-toolbar">
            <div className="preset-row">
              <button
                type="button"
                className="preset-chip"
                onClick={() => {
                  const current = Date.now();
                  setUnit("milliseconds");
                  setTimestampInput(String(current));
                  setDateInput(toDateTimeLocalValue(new Date(current)));
                }}
              >
                当前毫秒
              </button>
              <button
                type="button"
                className="preset-chip"
                onClick={() => {
                  const current = Math.floor(Date.now() / 1000);
                  setUnit("seconds");
                  setTimestampInput(String(current));
                }}
              >
                当前秒级
              </button>
            </div>
            <div className="inline-actions">
              <button
                type="button"
                className="secondary-button secondary-button--compact"
                onClick={() => setDateInput(toDateTimeLocalValue(new Date()))}
              >
                写入当前日期
              </button>
              <button
                type="button"
                className="secondary-button secondary-button--compact"
                onClick={() =>
                  handleCopy(
                    timestampResult.date ? formatDate(timestampResult.date) : "",
                    "本地时间",
                  )
                }
              >
                复制本地时间
              </button>
            </div>
          </div>
        </div>

        {copyStatus ? <p className="status-banner status-banner--success">{copyStatus}</p> : null}

        <div className="panel-grid panel-grid--dense">
          <article className="sub-panel">
            <div className="sub-panel__header">
              <h3>时间戳转日期</h3>
              <div className="segmented-control" role="tablist" aria-label="Timestamp unit">
                <button
                  type="button"
                  className={unit === "seconds" ? "is-active" : ""}
                  onClick={() => setUnit("seconds")}
                >
                  秒
                </button>
                <button
                  type="button"
                  className={unit === "milliseconds" ? "is-active" : ""}
                  onClick={() => setUnit("milliseconds")}
                >
                  毫秒
                </button>
              </div>
            </div>
            <label className="field">
              <span>输入时间戳</span>
              <input
                value={timestampInput}
                onChange={(event) => setTimestampInput(event.target.value)}
                placeholder={unit === "seconds" ? "1710566400" : "1710566400000"}
              />
            </label>
            {timestampResult.error ? (
              <p className="status-banner status-banner--error">{timestampResult.error}</p>
            ) : null}
            <div className="result-stack">
              <div className="result-box">
                <span>本地时间</span>
                <strong>{timestampResult.date ? formatDate(timestampResult.date) : "--"}</strong>
                <button
                  type="button"
                  className="secondary-button secondary-button--compact"
                  onClick={() =>
                    handleCopy(timestampResult.date ? formatDate(timestampResult.date) : "", "本地时间")
                  }
                >
                  复制
                </button>
              </div>
              <div className="result-box">
                <span>UTC</span>
                <strong>{timestampResult.date ? timestampResult.date.toUTCString() : "--"}</strong>
                <button
                  type="button"
                  className="secondary-button secondary-button--compact"
                  onClick={() =>
                    handleCopy(timestampResult.date ? timestampResult.date.toUTCString() : "", "UTC")
                  }
                >
                  复制
                </button>
              </div>
              <div className="result-box">
                <span>相对时间</span>
                <strong>{timestampResult.date ? relativeLabel(timestampResult.date) : "--"}</strong>
              </div>
            </div>
          </article>

          <article className="sub-panel">
            <div className="sub-panel__header">
              <h3>日期转时间戳</h3>
              <span>支持手动编辑</span>
            </div>
            <label className="field">
              <span>选择日期时间</span>
              <input
                type="datetime-local"
                step="1"
                value={dateInput}
                onChange={(event) => setDateInput(event.target.value)}
              />
            </label>
            {dateResult.error ? <p className="status-banner status-banner--error">{dateResult.error}</p> : null}
            <div className="result-stack">
              <div className="result-box">
                <span>毫秒时间戳</span>
                <strong>{dateResult.date ? dateResult.date.getTime() : "--"}</strong>
                <button
                  type="button"
                  className="secondary-button secondary-button--compact"
                  onClick={() =>
                    handleCopy(dateResult.date ? String(dateResult.date.getTime()) : "", "毫秒时间戳")
                  }
                >
                  复制
                </button>
              </div>
              <div className="result-box">
                <span>秒级时间戳</span>
                <strong>{dateResult.date ? Math.floor(dateResult.date.getTime() / 1000) : "--"}</strong>
                <button
                  type="button"
                  className="secondary-button secondary-button--compact"
                  onClick={() =>
                    handleCopy(
                      dateResult.date ? String(Math.floor(dateResult.date.getTime() / 1000)) : "",
                      "秒级时间戳",
                    )
                  }
                >
                  复制
                </button>
              </div>
              <div className="result-box">
                <span>ISO 8601</span>
                <strong>{dateResult.date ? dateResult.date.toISOString() : "--"}</strong>
                <button
                  type="button"
                  className="secondary-button secondary-button--compact"
                  onClick={() =>
                    handleCopy(dateResult.date ? dateResult.date.toISOString() : "", "ISO 时间")
                  }
                >
                  复制
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
