export type ReadJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: 400 | 413; error: string };

export async function readJsonWithLimit<T = unknown>(
  request: Request,
  maxBytes: number,
): Promise<ReadJsonResult<T>> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const trimmed = contentLengthHeader.trim();
    if (/^\d+$/.test(trimmed)) {
      const contentLength = Number(trimmed);
      if (Number.isFinite(contentLength) && contentLength > maxBytes) {
        return {
          ok: false,
          status: 413,
          error: `Corpo da requisição excede o limite de ${maxBytes} bytes.`,
        };
      }
    }
  }

  if (!request.body) {
    return {
      ok: false,
      status: 400,
      error: "Corpo da requisição ausente.",
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value) {
        continue;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return {
          ok: false,
          status: 413,
          error: `Corpo da requisição excede o limite de ${maxBytes} bytes.`,
        };
      }
      chunks.push(value);
    }
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Não foi possível ler o corpo da requisição.",
    };
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(merged);
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "JSON inválido.",
    };
  }
}
