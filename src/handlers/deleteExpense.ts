import { APIGatewayProxyHandler } from 'aws-lambda';

import { authenticateRequest } from '../lib/auth';
import { ValidationError } from '../lib/errors';
import { expenseRepository } from '../lib/dependencies';
import { handleError, jsonResponse } from '../lib/http';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = await authenticateRequest(event);
    const id = event.pathParameters?.id;

    if (!id) {
      throw new ValidationError('Expense id is required');
    }

    await expenseRepository.delete(userId, id);

    return jsonResponse(204, {
      success: true
    });
  } catch (error) {
    console.error('deleteExpense failed', { error });
    return handleError(error);
  }
};
