import type { ReactNode } from "react";
import { ClockIcon, FlowchartIcon, ImageInfoIcon, RegexIcon } from "@/components/icons";

export type ToolCategoryKey = "text" | "time" | "diagram" | "image";

export type ToolCategory = {
  key: ToolCategoryKey;
  label: string;
  description: string;
};

export type ToolDefinition = {
  href: string;
  kicker: string;
  title: string;
  description: string;
  highlights: string[];
  status: string;
  icon: ReactNode;
  category: ToolCategoryKey;
};

export const toolCategories: ToolCategory[] = [
  {
    key: "text",
    label: "文本处理",
    description: "正则、格式化、编码转换等文本类工具。",
  },
  {
    key: "time",
    label: "时间日期",
    description: "时间戳、日期换算、时区处理等工具。",
  },
  {
    key: "diagram",
    label: "图表图形",
    description: "Mermaid、流程图、结构图与可视化工具。",
  },
  {
    key: "image",
    label: "图片信息",
    description: "读取图片元数据、EXIF、格式与基础图像信息。",
  },
];

export const toolDefinitions: ToolDefinition[] = [
  {
    href: "/regex",
    kicker: "Pattern Testing",
    title: "正则工具",
    description: "快速验证表达式、调试 flags、查看匹配结果，并直接预览替换后的输出。",
    highlights: ["匹配高亮", "分组明细", "替换预览"],
    status: "已上线",
    icon: <RegexIcon className="icon" />,
    category: "text",
  },
  {
    href: "/timestamp",
    kicker: "Time Conversion",
    title: "时间戳工具",
    description: "将秒级或毫秒级时间戳转换为可读日期，也能从日期时间反推时间戳。",
    highlights: ["秒/毫秒切换", "UTC 展示", "当前时间快捷写入"],
    status: "已上线",
    icon: <ClockIcon className="icon" />,
    category: "time",
  },
  {
    href: "/mermaid",
    kicker: "Diagram Preview",
    title: "Mermaid 流程图",
    description: "粘贴 Mermaid 文本，右侧实时预览图表，并支持导出为 SVG 或 PNG 图片。",
    highlights: ["实时预览", "SVG 导出", "PNG 导出"],
    status: "已上线",
    icon: <FlowchartIcon className="icon" />,
    category: "diagram",
  },
  {
    href: "/image-info",
    kicker: "Image Metadata",
    title: "图片信息查看器",
    description: "读取图片基础信息、尺寸、格式与完整 EXIF 信息，并将关键信息与原始数据拆分展示。",
    highlights: ["基础信息", "EXIF 双列", "本地解析"],
    status: "已上线",
    icon: <ImageInfoIcon className="icon" />,
    category: "image",
  },
];
