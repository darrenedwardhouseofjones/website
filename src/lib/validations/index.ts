/**
 * Validation helper for API routes
 * Provides consistent error handling and response formatting
 */
import { NextResponse } from 'next/server';
import { z } from 'zod';

export interface ValidationResult<T> {
  success: true;
  data: T;
}

export interface ValidationError {
  success: false;
  error: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Validate request body against a Zod schema
 * Returns either validated data or an error response
 */
export async function validateBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T
): Promise<{ data: z.infer<T> } | { error: NextResponse }> {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      const errors = result.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      return {
        error: NextResponse.json(
          {
            error: 'Validation failed',
            details: errors,
          },
          { status: 400 }
        ),
      };
    }

    return { data: result.data };
  } catch {
    return {
      error: NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      ),
    };
  }
}

/**
 * Validate search params against a Zod schema
 */
export function validateSearchParams<T extends z.ZodTypeAny>(
  searchParams: URLSearchParams,
  schema: T
): { data: z.infer<T> } | { error: NextResponse } {
  const params: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  const result = schema.safeParse(params);

  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));

    return {
      error: NextResponse.json(
        {
          error: 'Invalid query parameters',
          details: errors,
        },
        { status: 400 }
      ),
    };
  }

  return { data: result.data };
}

/**
 * Validate form data against a Zod schema
 */
export async function validateFormData<T extends z.ZodTypeAny>(
  formData: FormData,
  schema: T
): Promise<{ data: z.infer<T> } | { error: NextResponse }> {
  try {
    const data: Record<string, any> = {};

    formData.forEach((value, key) => {
      // Handle multiple values for the same key
      if (data[key]) {
        if (Array.isArray(data[key])) {
          data[key].push(value);
        } else {
          data[key] = [data[key], value];
        }
      } else {
        data[key] = value;
      }
    });

    const result = schema.safeParse(data);

    if (!result.success) {
      const errors = result.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      return {
        error: NextResponse.json(
          {
            error: 'Validation failed',
            details: errors,
          },
          { status: 400 }
        ),
      };
    }

    return { data: result.data };
  } catch (e) {
    return {
      error: NextResponse.json(
        { error: 'Failed to parse form data' },
        { status: 400 }
      ),
    };
  }
}

/**
 * Create a validation error response
 */
export function validationError(message: string, details?: Array<{ field: string; message: string }>): NextResponse {
  return NextResponse.json(
    {
      error: message,
      details,
    },
    { status: 400 }
  );
}
