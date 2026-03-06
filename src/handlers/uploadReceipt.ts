import { APIGatewayProxyHandler } from 'aws-lambda';

import { authenticateRequest } from '../lib/auth';
import { expenseRepository, receiptService } from '../lib/dependencies';
import { handleError, jsonResponse } from '../lib/http';
import { uploadReceiptSchema, validateSchema } from '../lib/validation';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = await authenticateRequest(event);
    const id = event.pathParameters?.id;

    if (!id) {
      return jsonResponse(400, {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Expense id is required'
        }
      });
    }

    const body = event.body ? (JSON.parse(event.body) as unknown) : {};
    const payload = validateSchema(uploadReceiptSchema, body);

    await expenseRepository.getById(userId, id);

    const upload = await receiptService.generateUploadUrl({
      userId,
      expenseId: id,
      contentType: payload.contentType,
      fileName: payload.fileName
    });

    const updatedExpense = await expenseRepository.updateReceiptUrl(userId, id, upload.fileUrl);

    return jsonResponse(200, {
      success: true,
      data: {
        uploadUrl: upload.uploadUrl,
        expiresIn: upload.expiresIn,
        expense: updatedExpense
      }
    });
  } catch (error) {
    console.error('uploadReceipt failed', { error });
    return handleError(error);
  }
};
