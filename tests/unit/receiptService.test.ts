import { S3Client } from '@aws-sdk/client-s3';

import { ReceiptService } from '../../src/lib/receiptService';

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn().mockResolvedValue('https://signed')
}));

describe('ReceiptService', () => {
  it('generates upload url', async () => {
    const service = new ReceiptService({} as S3Client, 'bucket');

    const result = await service.generateUploadUrl({
      userId: 'u1',
      expenseId: 'e1',
      fileName: 'receipt.png',
      contentType: 'image/png'
    });

    expect(result.uploadUrl).toBe('https://signed');
    expect(result.fileUrl).toContain('bucket.s3.amazonaws.com');
  });

  it('throws when bucket is missing', async () => {
    const service = new ReceiptService({} as S3Client, '');

    await expect(
      service.generateUploadUrl({
        userId: 'u1',
        expenseId: 'e1',
        fileName: 'receipt.png',
        contentType: 'image/png'
      })
    ).rejects.toThrow('S3 bucket not configured');
  });
});
