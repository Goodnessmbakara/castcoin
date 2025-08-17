// Environment variable validation for Frame setup
// Validates all required environment variables for proper Frame functionality

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

interface FrameEnvVars {
  // Core OnchainKit variables
  NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME: string;
  NEXT_PUBLIC_URL: string;
  NEXT_PUBLIC_ICON_URL: string;
  NEXT_PUBLIC_ONCHAINKIT_API_KEY: string;
  
  // Frame metadata
  FARCASTER_HEADER: string;
  FARCASTER_PAYLOAD: string;
  FARCASTER_SIGNATURE: string;
  NEXT_PUBLIC_APP_ICON: string;
  NEXT_PUBLIC_APP_SUBTITLE: string;
  NEXT_PUBLIC_APP_DESCRIPTION: string;
  NEXT_PUBLIC_APP_SPLASH_IMAGE: string;
  NEXT_PUBLIC_SPLASH_BACKGROUND_COLOR: string;
  NEXT_PUBLIC_APP_PRIMARY_CATEGORY: string;
  NEXT_PUBLIC_APP_HERO_IMAGE: string;
  NEXT_PUBLIC_APP_TAGLINE: string;
  NEXT_PUBLIC_APP_OG_TITLE: string;
  NEXT_PUBLIC_APP_OG_DESCRIPTION: string;
  NEXT_PUBLIC_APP_OG_IMAGE: string;
  
  // Redis config
  REDIS_URL: string;
  REDIS_TOKEN: string;
  
  // Neynar API
  NEYNAR_API_KEY: string;
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function isValidColorCode(color: string): boolean {
  // Check if it's a valid hex color code
  return /^#[0-9A-F]{6}$/i.test(color);
}

export function validateEnvironment(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Required environment variables
  const requiredVars: (keyof FrameEnvVars)[] = [
    'NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME',
    'NEXT_PUBLIC_URL',
    'NEXT_PUBLIC_ONCHAINKIT_API_KEY',
    'FARCASTER_HEADER',
    'FARCASTER_PAYLOAD',
    'FARCASTER_SIGNATURE',
    'NEXT_PUBLIC_APP_ICON',
    'NEXT_PUBLIC_APP_DESCRIPTION',
    'NEXT_PUBLIC_APP_SPLASH_IMAGE',
    'NEXT_PUBLIC_SPLASH_BACKGROUND_COLOR',
    'NEXT_PUBLIC_APP_HERO_IMAGE',
    'REDIS_URL',
    'REDIS_TOKEN',
    'NEYNAR_API_KEY'
  ];
  
  // Check required variables
  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (!value) {
      errors.push(`Missing required environment variable: ${varName}`);
    }
  }
  
  // Validate URL format
  const urlVars: (keyof FrameEnvVars)[] = [
    'NEXT_PUBLIC_URL',
    'NEXT_PUBLIC_ICON_URL',
    'NEXT_PUBLIC_APP_ICON',
    'NEXT_PUBLIC_APP_SPLASH_IMAGE',
    'NEXT_PUBLIC_APP_HERO_IMAGE',
    'NEXT_PUBLIC_APP_OG_IMAGE'
  ];
  
  for (const varName of urlVars) {
    const value = process.env[varName];
    if (value && !isValidUrl(value)) {
      errors.push(`Invalid URL format for ${varName}: ${value}`);
    }
  }
  
  // Validate color code
  const colorValue = process.env.NEXT_PUBLIC_SPLASH_BACKGROUND_COLOR;
  if (colorValue && !isValidColorCode(colorValue)) {
    errors.push(`Invalid color code for NEXT_PUBLIC_SPLASH_BACKGROUND_COLOR: ${colorValue}. Expected format: #RRGGBB`);
  }
  
  // Optional variables with warnings
  const optionalVars: (keyof FrameEnvVars)[] = [
    'NEXT_PUBLIC_APP_SUBTITLE',
    'NEXT_PUBLIC_APP_PRIMARY_CATEGORY',
    'NEXT_PUBLIC_APP_TAGLINE',
    'NEXT_PUBLIC_APP_OG_TITLE',
    'NEXT_PUBLIC_APP_OG_DESCRIPTION'
  ];
  
  for (const varName of optionalVars) {
    const value = process.env[varName];
    if (!value) {
      warnings.push(`Optional environment variable not set: ${varName}`);
    }
  }
  
  // Validate URL is HTTPS in production
  const url = process.env.NEXT_PUBLIC_URL;
  if (url && process.env.NODE_ENV === 'production' && !url.startsWith('https://')) {
    warnings.push('NEXT_PUBLIC_URL should use HTTPS in production');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export function getEnvironmentSummary(): Record<string, string | undefined> {
  return {
    projectName: process.env.NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME,
    url: process.env.NEXT_PUBLIC_URL,
    apiKey: process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY ? '***SET***' : undefined,
    farcasterHeader: process.env.FARCASTER_HEADER ? '***SET***' : undefined,
    farcasterPayload: process.env.FARCASTER_PAYLOAD ? '***SET***' : undefined,
    farcasterSignature: process.env.FARCASTER_SIGNATURE ? '***SET***' : undefined,
    redisUrl: process.env.REDIS_URL ? '***SET***' : undefined,
    redisToken: process.env.REDIS_TOKEN ? '***SET***' : undefined,
    neynarApiKey: process.env.NEYNAR_API_KEY ? '***SET***' : undefined
  };
}
