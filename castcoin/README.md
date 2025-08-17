# MiniKit Template

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-onchain --mini`](), configured with:

- [MiniKit](https://docs.base.org/builderkits/minikit/overview)
- [OnchainKit](https://www.base.org/builders/onchainkit)
- [Tailwind CSS](https://tailwindcss.com)
- [Next.js](https://nextjs.org/docs)

## Getting Started

1. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

2. Verify environment variables, these will be set up by the `npx create-onchain --mini` command:

You can regenerate the FARCASTER Account Association environment variables by running `npx create-onchain --manifest` in your project directory.

The environment variables enable the following features:

- Frame metadata - Sets up the Frame Embed that will be shown when you cast your frame
- Account association - Allows users to add your frame to their account, enables notifications
- Redis API keys - Enable Webhooks and background notifications for your application by storing users notification details
- Neynar API key - Required for fetching user profiles, casts, reactions, and followers from the Farcaster network

**Note:** The application includes runtime validation for required environment variables. If any required variables are missing, the application will fail to start with clear error messages. See `.env.local.example` for a complete template of all required variables.

```bash
# Shared/OnchainKit variables
NEXT_PUBLIC_ONCHAINKIT_PROJECT_NAME=
NEXT_PUBLIC_URL=
NEXT_PUBLIC_ICON_URL=
NEXT_PUBLIC_ONCHAINKIT_API_KEY=

# Frame metadata
FARCASTER_HEADER=
FARCASTER_PAYLOAD=
FARCASTER_SIGNATURE=
NEXT_PUBLIC_APP_ICON=
NEXT_PUBLIC_APP_SUBTITLE=
NEXT_PUBLIC_APP_DESCRIPTION=
NEXT_PUBLIC_APP_SPLASH_IMAGE=
NEXT_PUBLIC_SPLASH_BACKGROUND_COLOR=
NEXT_PUBLIC_APP_PRIMARY_CATEGORY=
NEXT_PUBLIC_APP_HERO_IMAGE=
NEXT_PUBLIC_APP_TAGLINE=
NEXT_PUBLIC_APP_OG_TITLE=
NEXT_PUBLIC_APP_OG_DESCRIPTION=
NEXT_PUBLIC_APP_OG_IMAGE=

# Redis config
REDIS_URL=
REDIS_TOKEN=

# Neynar API Configuration
# Get your API key from: https://neynar.com/
# This is required for fetching user profiles, casts, reactions, and followers
NEYNAR_API_KEY=
```

3. Start the development server:
```bash
npm run dev
```

## Template Features

### Frame Configuration
- `.well-known/farcaster.json` endpoint configured for Frame metadata and account association
- Frame metadata automatically added to page headers in `layout.tsx`

### Background Notifications
- Redis-backed notification system using Upstash
- Ready-to-use notification endpoints in `api/notify` and `api/webhook`
- Notification client utilities in `lib/notification-client.ts`

### Theming
- Custom theme defined in `theme.css` with OnchainKit variables
- Pixel font integration with Pixelify Sans
- Dark/light mode support through OnchainKit

### MiniKit Provider
The app is wrapped with `MiniKitProvider` in `providers.tsx`, configured with:
- OnchainKit integration
- Access to Frames context
- Sets up Wagmi Connectors
- Sets up Frame SDK listeners
- Applies Safe Area Insets

## Customization

To get started building your own frame, follow these steps:

1. Remove the DemoComponents:
   - Delete `components/DemoComponents.tsx`
   - Remove demo-related imports from `page.tsx`

2. Start building your Frame:
   - Modify `page.tsx` to create your Frame UI
   - Update theme variables in `theme.css`
   - Adjust MiniKit configuration in `providers.tsx`

3. Add your frame to your account:
   - Cast your frame to see it in action
   - Share your frame with others to start building your community

## Frame Setup Validation and Testing

This project includes comprehensive validation and testing utilities to ensure your Frame is properly configured and working correctly.

### Testing Your Frame Setup

Run the complete Frame validation test suite:

```bash
npm run test:frame
```

This will test:
- ✅ Environment variable configuration
- ✅ Frame manifest endpoint (`.well-known/farcaster.json`)
- ✅ Webhook endpoint functionality
- ✅ Frame metadata in HTML

### Individual Validation Commands

Check environment variables:
```bash
npm run validate:env
```

Verify Next.js 15 compatibility:
```bash
npm run check:next15
```

### Manual Frame Testing

1. **Test Frame Manifest**: Visit `/.well-known/farcaster.json` in your browser
2. **Test Webhook**: Send a POST request to `/api/webhook` with sample payload
3. **Test Frame Metadata**: Check that Frame metadata is present in your HTML

### Troubleshooting Common Issues

**Environment Variables Missing**
- Run `npm run validate:env` to see which variables are missing
- Copy `.env.local.example` to `.env.local` and fill in your values
- Ensure all required variables are set before starting the app

**Frame Manifest Errors**
- Check that `NEXT_PUBLIC_URL` is set correctly
- Verify all Frame metadata URLs are accessible
- Ensure color codes are in `#RRGGBB` format

**Webhook Issues**
- Verify Redis configuration is correct
- Check that webhook URL is accessible from Farcaster
- Ensure FID ownership verification is working

**Next.js 15 Compatibility**
- Use the utilities in `lib/next15-compat.ts` for route parameters
- Handle async params properly in your route handlers
- Test with the compatibility checker

### Validation Utilities

- **`lib/env-validation.ts`**: Validates all environment variables
- **`lib/frame-validator.ts`**: Validates Frame metadata compliance
- **`lib/next15-compat.ts`**: Next.js 15 compatibility helpers
- **`scripts/test-frame-setup.ts`**: Complete test suite

## Learn More

- [MiniKit Documentation](https://docs.base.org/builderkits/minikit/overview)
- [OnchainKit Documentation](https://docs.base.org/builderkits/onchainkit/getting-started)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Farcaster Frame Documentation](https://docs.farcaster.xyz/developers/frames)
