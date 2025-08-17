// Next.js 15 compatibility utilities
// Handles async route params changes introduced in Next.js 15.3.3

import { ReadonlyURLSearchParams } from 'next/navigation';

// Type definitions for Next.js 15 async params
export interface AsyncParams {
  [key: string]: string | string[] | Promise<string | string[]>;
}

export interface SyncParams {
  [key: string]: string | string[];
}

// Helper to safely access route parameters
export async function getParam(params: AsyncParams | SyncParams, key: string): Promise<string | undefined> {
  const value = params[key];
  
  if (value === undefined) {
    return undefined;
  }
  
  if (typeof value === 'string') {
    return value;
  }
  
  if (Array.isArray(value)) {
    return value[0];
  }
  
  if (value instanceof Promise) {
    const resolved = await value;
    return Array.isArray(resolved) ? resolved[0] : resolved;
  }
  
  return undefined;
}

// Helper to safely access multiple route parameters
export async function getParams(params: AsyncParams | SyncParams, keys: string[]): Promise<Record<string, string | undefined>> {
  const result: Record<string, string | undefined> = {};
  
  for (const key of keys) {
    result[key] = await getParam(params, key);
  }
  
  return result;
}

// Helper to safely access search params
export function getSearchParam(searchParams: ReadonlyURLSearchParams | URLSearchParams, key: string): string | undefined {
  return searchParams.get(key) || undefined;
}

// Helper to safely access multiple search params
export function getSearchParams(searchParams: ReadonlyURLSearchParams | URLSearchParams, keys: string[]): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  
  for (const key of keys) {
    result[key] = getSearchParam(searchParams, key);
  }
  
  return result;
}

// Type guard to check if params are async
export function isAsyncParams(params: AsyncParams | SyncParams): params is AsyncParams {
  return Object.values(params).some(value => value instanceof Promise);
}

// Migration helper for existing code
export async function migrateParams<T extends Record<string, unknown>>(
  params: AsyncParams | SyncParams,
  transformer: (params: Record<string, string | undefined>) => T
): Promise<T> {
  const resolvedParams: Record<string, string | undefined> = {};
  
  for (const [key, value] of Object.entries(params)) {
    if (value instanceof Promise) {
      const resolved = await value;
      resolvedParams[key] = Array.isArray(resolved) ? resolved[0] : resolved;
    } else if (Array.isArray(value)) {
      resolvedParams[key] = value[0];
    } else {
      resolvedParams[key] = value;
    }
  }
  
  return transformer(resolvedParams);
}

// Utility for route handlers that need to handle both sync and async params
export async function handleRouteParams<T>(
  params: AsyncParams | SyncParams,
  handler: (params: Record<string, string | undefined>) => T | Promise<T>
): Promise<T> {
  const resolvedParams: Record<string, string | undefined> = {};
  
  for (const [key, value] of Object.entries(params)) {
    if (value instanceof Promise) {
      const resolved = await value;
      resolvedParams[key] = Array.isArray(resolved) ? resolved[0] : resolved;
    } else if (Array.isArray(value)) {
      resolvedParams[key] = value[0];
    } else {
      resolvedParams[key] = value;
    }
  }
  
  return await handler(resolvedParams);
}

// Validation utilities for route parameters
export function validateRequiredParam(value: string | undefined, paramName: string): string {
  if (!value) {
    throw new Error(`Missing required parameter: ${paramName}`);
  }
  return value;
}

export function validateOptionalParam(value: string | undefined, defaultValue: string): string {
  return value || defaultValue;
}

export function validateNumericParam(value: string | undefined, paramName: string): number {
  if (!value) {
    throw new Error(`Missing required parameter: ${paramName}`);
  }
  
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    throw new Error(`Invalid numeric parameter: ${paramName} = ${value}`);
  }
  
  return num;
}

export function validateOptionalNumericParam(value: string | undefined, defaultValue: number): number {
  if (!value) {
    return defaultValue;
  }
  
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    return defaultValue;
  }
  
  return num;
}
