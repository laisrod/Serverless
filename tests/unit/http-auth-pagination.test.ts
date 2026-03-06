import { APIGatewayProxyEvent } from 'aws-lambda';

import { AppError } from '../../src/lib/errors';
import { handleError, jsonResponse } from '../../src/lib/http';
import { decodeNextToken, encodeNextToken } from '../../src/lib/pagination';

jest.mock('aws-jwt-verify', () => ({
  CognitoJwtVerifier: {
    create: jest.fn().mockReturnValue({
      verify: jest.fn().mockResolvedValue({ sub: 'user-123' })
    })
  }
}));

describe('http and pagination', () => {
  it('creates json response', () => {
    const response = jsonResponse(200, { success: true, data: { ok: true } });
    expect(response.statusCode).toBe(200);
  });

  it('maps app error to status code', () => {
    const response = handleError(new AppError(400, 'BAD', 'bad'));
    expect(response.statusCode).toBe(400);
  });

  it('maps unknown error to 500', () => {
    const response = handleError(new Error('oops'));
    expect(response.statusCode).toBe(500);
  });

  it('encodes and decodes nextToken', () => {
    const token = encodeNextToken({ userId: 'u1', id: 'x1' });
    const decoded = decodeNextToken(token);

    expect(decoded).toEqual({ userId: 'u1', id: 'x1' });
  });

  it('returns undefined for invalid token', () => {
    expect(decodeNextToken('invalid')).toBeUndefined();
  });
});

describe('auth', () => {
  beforeEach(() => {
    process.env.COGNITO_USER_POOL_ID = 'pool';
    process.env.COGNITO_CLIENT_ID = 'client';
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('extracts bearer token', async () => {
    const { extractBearerToken } = await import('../../src/lib/auth');
    const event = {
      headers: { Authorization: 'Bearer abc' }
    } as unknown as APIGatewayProxyEvent;

    expect(extractBearerToken(event)).toBe('abc');
  });

  it('authenticates request and returns userId', async () => {
    const { authenticateRequest } = await import('../../src/lib/auth');
    const event = {
      headers: { Authorization: 'Bearer abc' }
    } as unknown as APIGatewayProxyEvent;

    const userId = await authenticateRequest(event);
    expect(userId).toBe('user-123');
  });

  it('throws when token is missing', async () => {
    const { extractBearerToken } = await import('../../src/lib/auth');
    const event = {
      headers: {}
    } as unknown as APIGatewayProxyEvent;

    expect(() => extractBearerToken(event)).toThrow('Missing bearer token');
  });

  it('throws when jwt verifier fails', async () => {
    const { CognitoJwtVerifier } = await import('aws-jwt-verify');
    (CognitoJwtVerifier.create as jest.Mock).mockReturnValueOnce({
      verify: jest.fn().mockRejectedValue(new Error('bad token'))
    });
    const { authenticateRequest } = await import('../../src/lib/auth');
    const event = {
      headers: { Authorization: 'Bearer abc' }
    } as unknown as APIGatewayProxyEvent;

    await expect(authenticateRequest(event)).rejects.toThrow('Invalid token');
  });

  it('throws when jwt has no sub claim', async () => {
    const { CognitoJwtVerifier } = await import('aws-jwt-verify');
    (CognitoJwtVerifier.create as jest.Mock).mockReturnValueOnce({
      verify: jest.fn().mockResolvedValue({})
    });
    const { authenticateRequest } = await import('../../src/lib/auth');
    const event = {
      headers: { Authorization: 'Bearer abc' }
    } as unknown as APIGatewayProxyEvent;

    await expect(authenticateRequest(event)).rejects.toThrow('Invalid token');
  });

  it('throws when cognito settings are missing', async () => {
    delete process.env.COGNITO_USER_POOL_ID;
    delete process.env.COGNITO_CLIENT_ID;
    const { authenticateRequest } = await import('../../src/lib/auth');
    const event = {
      headers: { Authorization: 'Bearer abc' }
    } as unknown as APIGatewayProxyEvent;

    await expect(authenticateRequest(event)).rejects.toThrow('Cognito settings are not configured');
  });

  it('reuses verifier instance between calls', async () => {
    const { CognitoJwtVerifier } = await import('aws-jwt-verify');
    const { authenticateRequest } = await import('../../src/lib/auth');
    const event = {
      headers: { Authorization: 'Bearer abc' }
    } as unknown as APIGatewayProxyEvent;

    await authenticateRequest(event);
    await authenticateRequest(event);

    expect(CognitoJwtVerifier.create).toHaveBeenCalledTimes(1);
  });
});
