import { S3Client } from '@aws-sdk/client-s3';

import { ddbDocClient, s3Client } from './awsClients';
import { ExpenseRepository } from '../repositories/expenseRepository';
import { ReceiptService } from './receiptService';

const tableName = process.env.EXPENSES_TABLE_NAME ?? '';
const bucketName = process.env.RECEIPTS_BUCKET_NAME ?? '';

export const expenseRepository = new ExpenseRepository(ddbDocClient, tableName);
export const receiptService = new ReceiptService(s3Client as S3Client, bucketName);
