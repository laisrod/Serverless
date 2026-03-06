import { APIGatewayProxyEvent } from 'aws-lambda';
import { CognitoJwtVerifier } from 'aws-jwt-verify';

import { UnauthorizedError } from './errors';

let verifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;

const getVerifier = (): ReturnType<typeof CognitoJwtVerifier.create> => {
  if (verifier) {
    return verifier;
  }

  const userPoolId = process.env.COGNITO_USER_POOL_ID;
  const clientId = process.env.COGNITO_CLIENT_ID;

  if (!userPoolId || !clientId) {
    throw new UnauthorizedError('Cognito settings are not configured');
  }

  verifier = CognitoJwtVerifier.create({
    userPoolId,
    tokenUse: 'access',
    clientId
  });

  return verifier;
};

export const extractBearerToken = (event: APIGatewayProxyEvent): string => {
  const authHeader = event.headers.Authorization ?? event.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing bearer token');
  }

  return authHeader.replace('Bearer ', '').trim();
};

export const authenticateRequest = async (event: APIGatewayProxyEvent): Promise<string> => {
  const token = extractBearerToken(event);
  const jwtVerifier = getVerifier();

  try {
    const payload = await jwtVerifier.verify(token);
    const userId = payload.sub;

    if (!userId) {
      throw new UnauthorizedError('Token does not contain subject claim');
    }

    return userId;
  } catch (error) {
    console.error('JWT validation failed', { error });
    throw new UnauthorizedError('Invalid token');
  }
};
