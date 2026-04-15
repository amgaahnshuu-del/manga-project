import { useState, useCallback } from 'react';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | object | null;
};

function isSerializableBody(body: RequestOptions['body']): body is object {
  return (
    body !== null &&
    body !== undefined &&
    typeof body === 'object' &&
    !(body instanceof ArrayBuffer) &&
    !ArrayBuffer.isView(body) &&
    !(body instanceof Blob) &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams) &&
    !(body instanceof ReadableStream)
  );
}

export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(
    async <T,>(
      endpoint: string,
      options?: RequestOptions
    ): Promise<ApiResponse<T>> => {
      setLoading(true);
      setError(null);

      try {
        const requestBody = isSerializableBody(options?.body)
          ? JSON.stringify(options?.body)
          : options?.body;
        const token = typeof window !== 'undefined' 
          ? localStorage.getItem('token')
          : null;

        const headers: HeadersInit = {
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(requestBody ? { 'Content-Type': 'application/json' } : {}),
          ...options?.headers,
        };

        const response = await fetch(`/api${endpoint}`, {
          ...options,
          body: requestBody,
          headers,
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || 'Request failed');
          return data;
        }

        return data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        setError(message);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { request, loading, error };
}
