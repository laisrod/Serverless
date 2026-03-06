import { APIGatewayProxyHandler } from 'aws-lambda';

import { authenticateRequest } from '../lib/auth';
import { expenseRepository } from '../lib/dependencies';
import { handleError, jsonResponse } from '../lib/http';
import { createExpenseSchema, validateSchema } from '../lib/validation';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = await authenticateRequest(event);
    const body = event.body ? (JSON.parse(event.body) as unknown) : {};
    const payload = validateSchema(createExpenseSchema, body);
    const expense = await expenseRepository.create(userId, payload);

    return jsonResponse(201, {
      success: true,
      data: expense
    });
  } catch (error) {
    console.error('createExpense failed', { error });
    return handleError(error);
  }
};
