import { ImageInfoLab } from "@/components/image-info-lab";
import { SiteShell } from "@/components/site-shell";

export default function ImageInfoPage() {
  return (
    <SiteShell
      title="图片信息查看器"
      subtitle="上传图片后查看基础文件信息、像素尺寸、格式、元数据与更完整的 EXIF 信息。图片预览仍在浏览器完成，元数据由服务端通过 ExifTool 解析。"
      ctaHref="/tools"
      ctaLabel="返回工具工作台"
    >
      <ImageInfoLab />
    </SiteShell>
  );
}
