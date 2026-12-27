export const mathMockReleaseEndpoint = '/api/math-mock-release';

export async function requestMathMockRelease<T>(action: 'preview' | 'approve' | 'history' | 'reactivate', body: unknown): Promise<T> {
  const response = await fetch(mathMockReleaseEndpoint + '/' + action, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The release check failed.');
  return result as T;
}
