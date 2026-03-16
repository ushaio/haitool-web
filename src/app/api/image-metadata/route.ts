import { NextResponse } from "next/server";

import { readCompleteImageMetadata } from "@/lib/server/image-metadata";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing image file." }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Unsupported file type." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const metadata = await readCompleteImageMetadata(Buffer.from(arrayBuffer), file.name);

    return NextResponse.json({ metadata });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to read image metadata.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
