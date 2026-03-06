import { APIGatewayProxyHandler } from 'aws-lambda';

import { authenticateRequest } from '../lib/auth';
import { ValidationError } from '../lib/errors';
import { expenseRepository } from '../lib/dependencies';
import { handleError, jsonResponse } from '../lib/http';
import { updateExpenseSchema, validateSchema } from '../lib/validation';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = await authenticateRequest(event);
    const id = event.pathParameters?.id;

    if (!id) {
      throw new ValidationError('Expense id is required');
    }

    const body = event.body ? (JSON.parse(event.body) as unknown) : {};
    const payload = validateSchema(updateExpenseSchema, body);
    const expense = await expenseRepository.update(userId, id, payload);

    return jsonResponse(200, {
      success: true,
      data: expense
    });
  } catch (error) {
    console.error('updateExpense failed', { error });
    return handleError(error);
  }
};
