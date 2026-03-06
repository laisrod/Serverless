import { APIGatewayProxyResult } from 'aws-lambda';

import { AppError } from './errors';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export const jsonResponse = <T>(statusCode: number, body: ApiResponse<T>): APIGatewayProxyResult => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(body)
});

export const handleError = (error: unknown): APIGatewayProxyResult => {
  if (error instanceof AppError) {
    return jsonResponse(error.statusCode, {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    });
  }

  console.error('Unhandled error', { error });

  return jsonResponse(500, {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Unexpected internal error'
    }
  });
};
