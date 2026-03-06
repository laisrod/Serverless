import { APIGatewayProxyHandler } from 'aws-lambda';

import { authenticateRequest } from '../lib/auth';
import { NotFoundError } from '../lib/errors';
import { expenseRepository } from '../lib/dependencies';
import { handleError, jsonResponse } from '../lib/http';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = await authenticateRequest(event);
    const id = event.pathParameters?.id;

    if (!id) {
      throw new NotFoundError('Expense id is required');
    }

    const expense = await expenseRepository.getById(userId, id);

    return jsonResponse(200, {
      success: true,
      data: expense
    });
  } catch (error) {
    console.error('getExpense failed', { error });
    return handleError(error);
  }
};
