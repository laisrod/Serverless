import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { ValidationError } from './errors';

export interface GenerateReceiptUploadInput {
  userId: string;
  expenseId: string;
  fileName: string;
  contentType: string;
}

export interface GenerateReceiptUploadOutput {
  uploadUrl: string;
  fileUrl: string;
  key: string;
  expiresIn: number;
}

export class ReceiptService {
  constructor(
    private readonly s3Client: S3Client,
    private readonly bucketName: string
  ) {}

  public async generateUploadUrl(
    input: GenerateReceiptUploadInput
  ): Promise<GenerateReceiptUploadOutput> {
    if (!this.bucketName) {
      throw new ValidationError('S3 bucket not configured');
    }

    const sanitizedName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `receipts/${input.userId}/${input.expenseId}/${Date.now()}-${sanitizedName}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ContentType: input.contentType
    });

    const expiresIn = 900;
    const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
    const fileUrl = `https://${this.bucketName}.s3.amazonaws.com/${key}`;

    return {
      uploadUrl,
      fileUrl,
      key,
      expiresIn
    };
  }
}
