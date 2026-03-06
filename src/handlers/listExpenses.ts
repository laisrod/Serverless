import { APIGatewayProxyHandler } from 'aws-lambda';

import { authenticateRequest } from '../lib/auth';
import { expenseRepository } from '../lib/dependencies';
import { handleError, jsonResponse } from '../lib/http';
import { listExpensesQuerySchema, validateSchema } from '../lib/validation';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const userId = await authenticateRequest(event);
    const query = validateSchema(listExpensesQuerySchema, event.queryStringParameters ?? {});

    const result = await expenseRepository.list(userId, query);

    return jsonResponse(200, {
      success: true,
      data: result
    });
  } catch (error) {
    console.error('listExpenses failed', { error });
    return handleError(error);
  }
};
