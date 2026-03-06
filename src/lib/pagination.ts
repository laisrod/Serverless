export const encodeNextToken = (lastEvaluatedKey: Record<string, unknown>): string => {
  const json = JSON.stringify(lastEvaluatedKey);
  return Buffer.from(json).toString('base64url');
};

export const decodeNextToken = (token?: string): Record<string, unknown> | undefined => {
  if (!token) {
    return undefined;
  }

  try {
    const json = Buffer.from(token, 'base64url').toString('utf8');
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return undefined;
  }
};
