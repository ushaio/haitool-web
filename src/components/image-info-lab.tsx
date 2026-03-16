"use client";

import { useEffect, useMemo, useState } from "react";

import { InfoHintIcon } from "./icons";

type ParsedImage = {
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
  aspectRatio: string;
  colorSpace?: string;
  hasAlpha?: boolean;
  lastModified: number;
  objectUrl: string;
  exifEntries: Array<[string, string]>;
  rawMetadata: string;
};

type MetadataApiResponse = {
  metadata?: Record<string, unknown>;
  error?: string;
};

const exifLabelMap: Record<string, string> = {
  JFIFVersion: "JFIF 版本",
  ImageWidth: "图片宽度",
  ImageHeight: "图片高度",
  ThumbnailWidth: "缩略图宽度",
  ThumbnailHeight: "缩略图高度",
  Orientation: "方向",
  DateTimeOriginal: "拍摄时间",
  CreateDate: "创建时间",
  ModifyDate: "修改时间",
  Make: "设备品牌",
  Model: "设备型号",
  LensModel: "镜头型号",
  Software: "处理软件",
  Artist: "作者",
  Copyright: "版权",
  ExposureTime: "曝光时间",
  FNumber: "光圈",
  ISO: "感光度",
  FocalLength: "焦距",
  ExposureProgram: "曝光程序",
  ExposureCompensation: "曝光补偿",
  MeteringMode: "测光模式",
  Flash: "闪光灯",
  WhiteBalance: "白平衡",
  LightSource: "光源",
  ShutterCount: "快门次数",
  ShutterCount2: "快门次数 2",
  ShutterCount3: "快门次数 3",
  MechanicalShutterCount: "机械快门次数",
  ImageCount: "拍摄计数",
  ShotNumber: "拍摄序号",
  CameraSerialNumber: "相机序列号",
  BodySerialNumber: "机身序列号",
  SerialNumber: "序列号",
  ColorSpace: "色彩空间",
  ColorSpaceData: "色彩空间数据",
  GPSLatitude: "GPS 纬度",
  GPSLongitude: "GPS 经度",
  GPSAltitude: "GPS 海拔",
  XResolution: "水平分辨率",
  YResolution: "垂直分辨率",
  ResolutionUnit: "分辨率单位",
  Compression: "压缩方式",
  BitsPerSample: "位深",
  PixelXDimension: "像素宽度",
  PixelYDimension: "像素高度",
  ProfileVersion: "配置文件版本",
  ProfileClass: "配置文件类别",
  ProfileConnectionSpace: "配置连接空间",
  ProfileDateTime: "配置文件时间",
  ProfileFileSignature: "配置文件签名",
  ProfileDescription: "配置文件描述",
  ProfileCopyright: "配置文件版权",
  RenderingIntent: "渲染意图",
  RedMatrixColumn: "红色矩阵列",
  GreenMatrixColumn: "绿色矩阵列",
  BlueMatrixColumn: "蓝色矩阵列",
  MediaWhitePoint: "介质白点",
  RedTRC: "红色 TRC 曲线",
  GreenTRC: "绿色 TRC 曲线",
  BlueTRC: "蓝色 TRC 曲线",
};

const prioritizedExifGroups = [
  ["DateTimeOriginal", "CreateDate", "ModifyDate", "Make", "Model", "LensModel"],
  [
    "ShutterCount",
    "MechanicalShutterCount",
    "ImageCount",
    "ShotNumber",
    "CameraSerialNumber",
    "SerialNumber",
  ],
  [
    "FocalLength",
    "FNumber",
    "ExposureTime",
    "ISO",
    "WhiteBalance",
    "Flash",
    "LightSource",
    "ExposureProgram",
    "ExposureCompensation",
    "MeteringMode",
  ],
  [
    "ImageWidth",
    "ImageHeight",
    "PixelXDimension",
    "PixelYDimension",
    "Orientation",
    "XResolution",
    "YResolution",
    "ResolutionUnit",
  ],
  [
    "ColorSpace",
    "ColorSpaceData",
    "ProfileDescription",
    "ProfileVersion",
    "ProfileClass",
    "ProfileConnectionSpace",
    "RenderingIntent",
  ],
  ["Software", "Artist", "Copyright", "GPSLatitude", "GPSLongitude", "GPSAltitude"],
] as const;

const trailingExifKeys = [
  "ThumbnailWidth",
  "ThumbnailHeight",
  "JFIFVersion",
  "Compression",
  "BitsPerSample",
  "ProfileDateTime",
  "ProfileFileSignature",
  "ProfileCopyright",
  "RedMatrixColumn",
  "GreenMatrixColumn",
  "BlueMatrixColumn",
  "MediaWhitePoint",
  "RedTRC",
  "GreenTRC",
  "BlueTRC",
] as const;

const timeExifKeys = new Set(["DateTimeOriginal", "CreateDate", "ModifyDate", "ProfileDateTime"]);
const shutterCountKeys = ["ShutterCount", "MechanicalShutterCount", "ShutterCount2", "ShutterCount3", "ImageCount", "ShotNumber"] as const;
const serialNumberKeys = ["CameraSerialNumber", "BodySerialNumber", "SerialNumber"] as const;

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes)) {
    return "--";
  }

  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

function readImageSize(file: File) {
  return new Promise<{
    width: number;
    height: number;
    objectUrl: string;
  }>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      resolve({
        width: image.naturalWidth,
        height: image.naturalHeight,
        objectUrl,
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("无法读取图片尺寸"));
    };

    image.src = objectUrl;
  });
}

function normalizeExif(data: Record<string, unknown> | null | undefined) {
  if (!data) {
    return [] as Array<[string, string]>;
  }

  return Object.entries(data)
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(
      ([key, value]) =>
        [
          key,
          value instanceof Date ? value.toISOString() : typeof value === "object" ? JSON.stringify(value) : String(value),
        ] as [string, string],
    )
    .sort(([a], [b]) => a.localeCompare(b));
}

function formatExifKey(key: string) {
  const translated = exifLabelMap[key];
  return translated ? `${key} / ${translated}` : key;
}

function getUserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "本地时区";
}

function formatLocalDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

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

function getTimeHint(key: string, value: string) {
  if (!timeExifKeys.has(key)) {
    return null;
  }

  const localTime = formatLocalDateTime(value);
  if (!localTime) {
    return null;
  }

  return {
    timezone: getUserTimeZone(),
    localTime,
  };
}

function getFirstAvailableMetadataValue(exifMap: Map<string, string>, keys: readonly string[]) {
  for (const key of keys) {
    const value = exifMap.get(key);
    if (value) {
      return { key, value };
    }
  }

  return null;
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function ImageInfoLab() {
  const [parsed, setParsed] = useState<ParsedImage | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);

  useEffect(() => {
    return () => {
      if (parsed?.objectUrl) {
        URL.revokeObjectURL(parsed.objectUrl);
      }
    };
  }, [parsed]);

  const baseInfo = useMemo(() => {
    if (!parsed) {
      return [];
    }

    return [
      ["FileName / 文件名", parsed.name],
      ["MimeType / MIME 类型", parsed.type || "未知"],
      ["FileSize / 文件大小", formatBytes(parsed.size)],
      ["Dimensions / 像素尺寸", `${parsed.width} x ${parsed.height}`],
      ["AspectRatio / 宽高比", parsed.aspectRatio],
      ["LastModified / 最后修改", new Date(parsed.lastModified).toLocaleString("zh-CN")],
      ["ColorSpace / 色彩空间", parsed.colorSpace || "未提供"],
      ["AlphaChannel / 透明通道", parsed.hasAlpha === undefined ? "未提供" : parsed.hasAlpha ? "有" : "无"],
    ] as Array<[string, string]>;
  }, [parsed]);

  const metadataSummary = useMemo(() => {
    if (!parsed) {
      return [];
    }

    const exifMap = new Map(parsed.exifEntries);
    const summaryKeys = [
      "ImageWidth",
      "ImageHeight",
      "Orientation",
      "DateTimeOriginal",
      "CreateDate",
      "Make",
      "Model",
      "LensModel",
      "FNumber",
      "ExposureTime",
      "ISO",
      "FocalLength",
      "ColorSpace",
    ];

    const summaryItems = summaryKeys
      .filter((key) => exifMap.has(key))
      .map((key) => [formatExifKey(key), exifMap.get(key) ?? ""] as [string, string]);

    const shutterCount = getFirstAvailableMetadataValue(exifMap, shutterCountKeys);
    if (shutterCount) {
      summaryItems.splice(8, 0, [formatExifKey(shutterCount.key), shutterCount.value]);
    }

    const serialNumber = getFirstAvailableMetadataValue(exifMap, serialNumberKeys);
    if (serialNumber) {
      summaryItems.push([formatExifKey(serialNumber.key), serialNumber.value]);
    }

    return summaryItems;
  }, [parsed]);

  const sortedExifEntries = useMemo(() => {
    if (!parsed) {
      return [];
    }

    const priorityMap = new Map<string, number>();

    prioritizedExifGroups.forEach((group, groupIndex) => {
      group.forEach((key, index) => {
        priorityMap.set(key, groupIndex * 100 + index);
      });
    });

    trailingExifKeys.forEach((key, index) => {
      priorityMap.set(key, 10_000 + index);
    });

    return [...parsed.exifEntries].sort(([keyA], [keyB]) => {
      const priorityA = priorityMap.get(keyA);
      const priorityB = priorityMap.get(keyB);

      if (priorityA !== undefined && priorityB !== undefined) {
        return priorityA - priorityB;
      }

      if (priorityA !== undefined) {
        return -1;
      }

      if (priorityB !== undefined) {
        return 1;
      }

      return keyA.localeCompare(keyB);
    });
  }, [parsed]);

  function pushStatus(message: string) {
    setStatus(message);
    window.setTimeout(() => setStatus(""), 1600);
  }

  async function handleCopyRawMetadata() {
    if (!parsed?.rawMetadata) {
      return;
    }

    const ok = await copyText(parsed.rawMetadata);
    pushStatus(ok ? "原始元数据已复制" : "复制原始元数据失败");
  }

  async function handleFileChange(file: File | undefined) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setParsed((current) => {
        if (current?.objectUrl) {
          URL.revokeObjectURL(current.objectUrl);
        }
        return null;
      });
      setError("请选择或拖入图片文件");
      return;
    }

    setLoading(true);
    setError("");
    setStatus("");

    try {
      const [{ width, height, objectUrl }, metadataResponse] = await Promise.all([
        readImageSize(file),
        (async () => {
          const formData = new FormData();
          formData.set("file", file);

          const response = await fetch("/api/image-metadata", {
            method: "POST",
            body: formData,
          });

          const payload = (await response.json()) as MetadataApiResponse;

          if (!response.ok) {
            throw new Error(payload.error || "图片元数据解析失败");
          }

          return payload;
        })(),
      ]);

      const normalizedRaw =
        metadataResponse.metadata && typeof metadataResponse.metadata === "object" ? metadataResponse.metadata : {};
      const exifEntries = normalizeExif(normalizedRaw);

      setParsed((current) => {
        if (current?.objectUrl) {
          URL.revokeObjectURL(current.objectUrl);
        }

        return {
          name: file.name,
          type: file.type,
          size: file.size,
          width,
          height,
          aspectRatio: `${width}:${height}`,
          lastModified: file.lastModified,
          objectUrl,
          exifEntries,
          rawMetadata: JSON.stringify(normalizedRaw, null, 2),
          colorSpace: "ColorSpace" in normalizedRaw ? String(normalizedRaw.ColorSpace) : undefined,
          hasAlpha: file.type === "image/png" || file.type === "image/webp" ? true : undefined,
        };
      });
    } catch (err) {
      setParsed((current) => {
        if (current?.objectUrl) {
          URL.revokeObjectURL(current.objectUrl);
        }
        return null;
      });
      setError(err instanceof Error ? err.message : "图片解析失败");
    } finally {
      setLoading(false);
    }
  }

  function handleDragOver(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragActive(true);
  }

  function handleDragLeave(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragActive(false);
  }

  function handleDrop(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragActive(false);
    handleFileChange(event.dataTransfer.files?.[0]);
  }

  return (
    <section className="tool-layout tool-layout--single">
      <div className="tool-main glass-panel">
        <div className="tool-main__intro tool-main__intro--dense">
          <div>
            <p className="eyebrow">Image Metadata</p>
            <h2>上传图片，快速查看完整信息</h2>
          </div>
        </div>

        <div className="upload-panel">
          <label
            className={`upload-dropzone${isDragActive ? " is-drag-active" : ""}`}
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input type="file" accept="image/*" onChange={(event) => handleFileChange(event.target.files?.[0])} />
            <strong>选择或拖入图片文件</strong>
            <p>支持 JPG、PNG、WebP、HEIC 等常见图片格式，服务端通过 ExifTool 做更完整的元数据解析。</p>
          </label>
        </div>

        {loading ? <p className="status-banner status-banner--success">正在读取图片信息...</p> : null}
        {status ? <p className="status-banner status-banner--success">{status}</p> : null}
        {error ? <p className="status-banner status-banner--error">{error}</p> : null}

        {parsed ? (
          <div className="image-inspector image-inspector--compact">
            <div className="image-side-stack">
              <section className="sub-panel preview-panel">
                <div className="sub-panel__header">
                  <h3>图片预览</h3>
                  <span>
                    {parsed.width} x {parsed.height}
                  </span>
                </div>
                <div className="image-preview">
                  <img src={parsed.objectUrl} alt={parsed.name} className="image-preview__img" />
                </div>
              </section>

              <section className="sub-panel">
                <div className="sub-panel__header">
                  <h3>元数据面板</h3>
                  <span>{metadataSummary.length || baseInfo.length} 项</span>
                </div>
                <div className="metadata-grid">
                  {(metadataSummary.length ? metadataSummary : baseInfo.slice(0, 6)).map(([key, value]) => (
                    <div key={key} className="summary-item summary-item--compact">
                      <span>{key}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="sub-panel">
                <div className="sub-panel__header">
                  <h3>解析原始数据</h3>
                  <button
                    type="button"
                    className="secondary-button secondary-button--compact"
                    onClick={handleCopyRawMetadata}
                  >
                    复制
                  </button>
                </div>
                <pre className="raw-metadata-panel">{parsed.rawMetadata || "{}"}</pre>
              </section>
            </div>

            <div className="image-meta-stack">
              <section className="sub-panel">
                <div className="sub-panel__header">
                  <h3>基础信息</h3>
                  <span>{baseInfo.length} 项</span>
                </div>
                <div className="summary-grid">
                  {baseInfo.map(([key, value]) => (
                    <div key={key} className="summary-item">
                      <span>{key}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="sub-panel exif-panel">
                <div className="sub-panel__header">
                  <h3>EXIF 信息</h3>
                  <span>{sortedExifEntries.length} 项</span>
                </div>
                {sortedExifEntries.length ? (
                  <div className="exif-grid">
                    {sortedExifEntries.map(([key, value]) => {
                      const timeHint = getTimeHint(key, value);

                      return (
                        <div key={key} className="summary-item summary-item--compact">
                          <span className="exif-label">
                            <span>{formatExifKey(key)}</span>
                            {timeHint ? (
                              <span className="meta-hint" tabIndex={0}>
                                <span className="meta-hint__trigger" aria-label="查看本地时区时间">
                                  <InfoHintIcon className="meta-hint__icon" />
                                </span>
                                <span className="meta-hint__popup" role="tooltip">
                                  <strong>本地时间</strong>
                                  <small>{timeHint.localTime}</small>
                                  <small>{timeHint.timezone}</small>
                                </span>
                              </span>
                            ) : null}
                          </span>
                          <strong>{value}</strong>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="muted-copy">没有读取到 EXIF 信息，这张图片可能不包含相关元数据。</p>
                )}
              </section>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
