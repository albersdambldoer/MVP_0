/**
 * Cloudflare R2 (S3-compatible) helpers.
 * Wire credentials via env; never expose secrets to the client.
 */
export interface R2PutOptions {
  key: string;
  body: Buffer | Uint8Array | Blob | string;
  contentType?: string;
}

export async function putObject(_options: R2PutOptions): Promise<{ key: string }> {
  throw new Error(
    "R2 upload not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET.",
  );
}

export function publicUrlForKey(_key: string): string {
  throw new Error("R2 public URL not configured.");
}
