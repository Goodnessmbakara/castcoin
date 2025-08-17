// Frame validation utility for Farcaster Frame compliance
// Validates Frame metadata against current Farcaster specifications

interface FrameMetadata {
  version: string;
  name?: string;
  subtitle?: string;
  description?: string;
  screenshotUrls?: string[];
  iconUrl?: string;
  splashImageUrl?: string;
  splashBackgroundColor?: string;
  homeUrl?: string;
  webhookUrl?: string;
  primaryCategory?: string;
  tags?: string[];
  heroImageUrl?: string;
  tagline?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
}

interface FrameManifest {
  accountAssociation: {
    header: string;
    payload: string;
    signature: string;
  };
  frame: FrameMetadata;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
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
  return /^#[0-9A-F]{6}$/i.test(color);
}

function isValidVersion(version: string): boolean {
  return /^\d+$/.test(version);
}

export function validateFrameMetadata(metadata: FrameMetadata): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Required fields
  if (!metadata.version) {
    errors.push('Frame version is required');
  } else if (!isValidVersion(metadata.version)) {
    errors.push('Frame version must be a valid number');
  }
  
  if (!metadata.name) {
    errors.push('Frame name is required');
  }
  
  if (!metadata.description) {
    errors.push('Frame description is required');
  }
  
  if (!metadata.iconUrl) {
    errors.push('Frame icon URL is required');
  } else if (!isValidUrl(metadata.iconUrl)) {
    errors.push('Frame icon URL must be a valid URL');
  }
  
  if (!metadata.splashImageUrl) {
    errors.push('Frame splash image URL is required');
  } else if (!isValidUrl(metadata.splashImageUrl)) {
    errors.push('Frame splash image URL must be a valid URL');
  }
  
  if (!metadata.splashBackgroundColor) {
    errors.push('Frame splash background color is required');
  } else if (!isValidColorCode(metadata.splashBackgroundColor)) {
    errors.push('Frame splash background color must be a valid hex color code (#RRGGBB)');
  }
  
  if (!metadata.homeUrl) {
    errors.push('Frame home URL is required');
  } else if (!isValidUrl(metadata.homeUrl)) {
    errors.push('Frame home URL must be a valid URL');
  }
  
  if (!metadata.webhookUrl) {
    errors.push('Frame webhook URL is required');
  } else if (!isValidUrl(metadata.webhookUrl)) {
    errors.push('Frame webhook URL must be a valid URL');
  }
  
  if (!metadata.heroImageUrl) {
    errors.push('Frame hero image URL is required');
  } else if (!isValidUrl(metadata.heroImageUrl)) {
    errors.push('Frame hero image URL must be a valid URL');
  }
  
  // Optional fields with warnings
  if (!metadata.subtitle) {
    warnings.push('Frame subtitle is recommended for better discoverability');
  }
  
  if (!metadata.primaryCategory) {
    warnings.push('Frame primary category is recommended for better discoverability');
  }
  
  if (!metadata.tagline) {
    warnings.push('Frame tagline is recommended for better discoverability');
  }
  
  if (!metadata.ogTitle) {
    warnings.push('Frame OG title is recommended for better social sharing');
  }
  
  if (!metadata.ogDescription) {
    warnings.push('Frame OG description is recommended for better social sharing');
  }
  
  if (!metadata.ogImageUrl) {
    warnings.push('Frame OG image URL is recommended for better social sharing');
  } else if (!isValidUrl(metadata.ogImageUrl)) {
    errors.push('Frame OG image URL must be a valid URL');
  }
  
  // Validate URL protocols
  const urlFields = ['iconUrl', 'splashImageUrl', 'homeUrl', 'webhookUrl', 'heroImageUrl', 'ogImageUrl'];
  for (const field of urlFields) {
    const url = metadata[field as keyof FrameMetadata] as string;
    if (url && !url.startsWith('https://') && !url.startsWith('http://')) {
      warnings.push(`${field} should use HTTP/HTTPS protocol`);
    }
  }
  
  // Validate image URLs are accessible (basic check)
  const imageFields = ['iconUrl', 'splashImageUrl', 'heroImageUrl', 'ogImageUrl'];
  for (const field of imageFields) {
    const url = metadata[field as keyof FrameMetadata] as string;
    if (url && !url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
      warnings.push(`${field} should point to an image file`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export function validateFrameManifest(manifest: FrameManifest): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Validate account association
  if (!manifest.accountAssociation) {
    errors.push('Account association is required');
  } else {
    if (!manifest.accountAssociation.header) {
      errors.push('Account association header is required');
    }
    if (!manifest.accountAssociation.payload) {
      errors.push('Account association payload is required');
    }
    if (!manifest.accountAssociation.signature) {
      errors.push('Account association signature is required');
    }
  }
  
  // Validate frame metadata
  if (!manifest.frame) {
    errors.push('Frame metadata is required');
  } else {
    const frameValidation = validateFrameMetadata(manifest.frame);
    errors.push(...frameValidation.errors);
    warnings.push(...frameValidation.warnings);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export function validateFrameJson(jsonString: string): ValidationResult {
  try {
    const manifest = JSON.parse(jsonString);
    return validateFrameManifest(manifest);
  } catch (error) {
    return {
      isValid: false,
      errors: [`Invalid JSON format: ${error}`],
      warnings: []
    };
  }
}

export function generateFrameValidationReport(manifest: FrameManifest): string {
  const validation = validateFrameManifest(manifest);
  
  let report = 'Frame Validation Report\n';
  report += '========================\n\n';
  
  if (validation.isValid) {
    report += '✅ Frame is valid!\n\n';
  } else {
    report += '❌ Frame has validation errors:\n';
    validation.errors.forEach(error => {
      report += `  - ${error}\n`;
    });
    report += '\n';
  }
  
  if (validation.warnings.length > 0) {
    report += '⚠️  Warnings:\n';
    validation.warnings.forEach(warning => {
      report += `  - ${warning}\n`;
    });
    report += '\n';
  }
  
  report += 'Frame Details:\n';
  report += `  Name: ${manifest.frame?.name || 'Not set'}\n`;
  report += `  Version: ${manifest.frame?.version || 'Not set'}\n`;
  report += `  Description: ${manifest.frame?.description || 'Not set'}\n`;
  report += `  Home URL: ${manifest.frame?.homeUrl || 'Not set'}\n`;
  report += `  Webhook URL: ${manifest.frame?.webhookUrl || 'Not set'}\n`;
  
  return report;
}
