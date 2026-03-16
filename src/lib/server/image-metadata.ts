import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { ExifTool } from "exiftool-vendored";

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

const tempDirectory = path.join(os.tmpdir(), "haitool-web-image-metadata");

const globalExifTool = globalThis as typeof globalThis & {
  __haitoolExifTool__?: ExifTool;
  __haitoolExifToolBound__?: boolean;
};

const exifTool =
  globalExifTool.__haitoolExifTool__ ??
  new ExifTool({
    taskTimeoutMillis: 30_000,
  });

if (!globalExifTool.__haitoolExifTool__) {
  globalExifTool.__haitoolExifTool__ = exifTool;
}

if (!globalExifTool.__haitoolExifToolBound__) {
  globalExifTool.__haitoolExifToolBound__ = true;
  process.once("beforeExit", () => {
    void exifTool.end();
  });
}

function serializeMetadataValue(value: unknown): JsonValue | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (typeof value === "bigint") {
    return Number(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
    return `[binary:${value.length}]`;
  }

  if (Array.isArray(value)) {
    return value
      .map((entry) => serializeMetadataValue(entry))
      .filter((entry): entry is JsonValue => entry !== undefined);
  }

  if (typeof value === "object") {
    const objectValue = value as {
      toISOString?: () => string;
      toJSON?: () => unknown;
    };

    if (typeof objectValue.toISOString === "function") {
      try {
        return objectValue.toISOString();
      } catch {
        // Fall through to generic serialization.
      }
    }

    if (typeof objectValue.toJSON === "function") {
      return serializeMetadataValue(objectValue.toJSON());
    }

    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, entryValue]) => [key, serializeMetadataValue(entryValue)] as const)
      .filter((entry): entry is readonly [string, JsonValue] => entry[1] !== undefined);

    if (entries.length > 0) {
      return Object.fromEntries(entries);
    }
  }

  return String(value);
}

export async function readCompleteImageMetadata(buffer: Buffer, originalFileName: string) {
  await mkdir(tempDirectory, { recursive: true });

  const extension = path.extname(originalFileName) || ".jpg";
  const tempFilePath = path.join(tempDirectory, `${randomUUID()}${extension}`);

  await writeFile(tempFilePath, buffer);

  try {
    const tags = await exifTool.read(tempFilePath);

    return Object.fromEntries(
      Object.entries(tags)
        .filter(([key]) => key !== "SourceFile")
        .map(([key, value]) => [key, serializeMetadataValue(value)] as const)
        .filter((entry): entry is readonly [string, JsonValue] => entry[1] !== undefined),
    );
  } finally {
    await unlink(tempFilePath).catch(() => undefined);
  }
}
