import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { StorageProvider } from '../contracts';
import { getR2Env } from '../env';

export class CloudflareR2Provider implements StorageProvider {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor() {
    const env = getR2Env();

    this.bucket = env.bucketName;

    this.client = new S3Client({
      region: 'auto',
      endpoint:
        env.endpoint ??
        `https://${env.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.accessKeyId,
        secretAccessKey: env.secretAccessKey,
      },
    });
  }

  async upload(input: {
    key: string;
    body: Uint8Array;
    contentType: string;
    cacheControl?: string;
  }): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: this.safeKey(input.key),
        Body: input.body,
        ContentType: input.contentType,
        CacheControl:
          input.cacheControl ?? 'private, max-age=0, no-cache',
      }),
    );
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: this.safeKey(key),
      }),
    );
  }

  async createSignedDownloadUrl(
    key: string,
    expiresInSeconds = 300,
  ): Promise<string> {
    if (
      expiresInSeconds < 1 ||
      expiresInSeconds > 604800
    ) {
      throw new Error(
        'Signed URL expiry must be between 1 and 604800 seconds',
      );
    }

    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: this.safeKey(key),
      }),
      { expiresIn: expiresInSeconds },
    );
  }

  private safeKey(key: string): string {
    const normalized = key.replace(/^\/+/, '');

    if (
      !normalized ||
      normalized
        .split('/')
        .some((part) => part === '..' || part === '.')
    ) {
      throw new Error('Invalid object key');
    }

    return normalized;
  }
}
