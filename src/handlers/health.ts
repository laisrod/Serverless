import { APIGatewayProxyHandler } from 'aws-lambda';

import { jsonResponse } from '../lib/http';

export const handler: APIGatewayProxyHandler = async () =>
  jsonResponse(200, {
    success: true,
    data: {
      service: 'expenses-serverless-api',
      status: 'ok'
    }
  });
