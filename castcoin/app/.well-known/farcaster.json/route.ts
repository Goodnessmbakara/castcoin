import { validateEnvironment } from "@/lib/env-validation";
import { validateFrameManifest } from "@/lib/frame-validator";

function withValidProperties(
  properties: Record<string, undefined | string | string[]>,
) {
  return Object.fromEntries(
    Object.entries(properties).filter(([key, value]) => {
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return !!value;
    }),
  );
}

export async function GET() {
  // Validate environment variables
  const validation = validateEnvironment();
  if (!validation.isValid) {
    return Response.json(
      { 
        error: "Frame configuration error", 
        details: validation.errors,
        warnings: validation.warnings 
      },
      { status: 500 }
    );
  }

  const URL = process.env.NEXT_PUBLIC_URL;
  if (!URL) {
    return Response.json(
      { error: "NEXT_PUBLIC_URL is required" },
      { status: 500 }
    );
  }

  const manifest = {
    accountAssociation: {
      header: process.env.FARCASTER_HEADER,
      payload: process.env.FARCASTER_PAYLOAD,
      signature: process.env.FARCASTER_SIGNATURE,
    },
    frame: withValidProperties({
      version: "1",
      name: process.env.NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME,
      subtitle: process.env.NEXT_PUBLIC_APP_SUBTITLE,
      description: process.env.NEXT_PUBLIC_APP_DESCRIPTION,
      screenshotUrls: [],
      iconUrl: process.env.NEXT_PUBLIC_APP_ICON,
      splashImageUrl: process.env.NEXT_PUBLIC_APP_SPLASH_IMAGE,
      splashBackgroundColor: process.env.NEXT_PUBLIC_SPLASH_BACKGROUND_COLOR,
      homeUrl: URL,
      webhookUrl: `${URL}/api/webhook`,
      primaryCategory: process.env.NEXT_PUBLIC_APP_PRIMARY_CATEGORY,
      tags: [],
      heroImageUrl: process.env.NEXT_PUBLIC_APP_HERO_IMAGE,
      tagline: process.env.NEXT_PUBLIC_APP_TAGLINE,
      ogTitle: process.env.NEXT_PUBLIC_APP_OG_TITLE,
      ogDescription: process.env.NEXT_PUBLIC_APP_OG_DESCRIPTION,
      ogImageUrl: process.env.NEXT_PUBLIC_APP_OG_IMAGE,
    }),
  };

  // Validate Frame manifest
  const frameValidation = validateFrameManifest(manifest);
  if (!frameValidation.isValid) {
    console.error('Frame validation failed:', frameValidation.errors);
    // Return manifest anyway but log errors for debugging
  }

  return Response.json(manifest);
}
