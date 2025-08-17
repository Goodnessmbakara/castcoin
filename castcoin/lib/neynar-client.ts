// Client-safe Neynar API functions
// These functions call the server API routes instead of using server-only code

import type {
  FetchBulkUsersResponse,
  FetchFeedResponse,
  FetchCastReactionsResponse,
  FetchUserFollowersResponse,
} from './types/neynar';

// Fetch user profile(s)
export async function getUserProfile(fid: number): Promise<FetchBulkUsersResponse> {
  const response = await fetch(`/api/neynar/profile?fid=${fid}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch user profile: ${response.statusText}`);
  }
  return response.json();
}

// Fetch feeds for a user (casts by user)
export async function getUserCasts(fid: number): Promise<FetchFeedResponse> {
  const response = await fetch(`/api/neynar/casts?fid=${fid}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch user casts: ${response.statusText}`);
  }
  return response.json();
}

// Fetch reactions for a specific cast
export async function getCastReactions(castHash: string): Promise<FetchCastReactionsResponse> {
  const response = await fetch(`/api/neynar/reactions?castHash=${castHash}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch cast reactions: ${response.statusText}`);
  }
  return response.json();
}

// Fetch followers
export async function getUserFollowers(fid: number): Promise<FetchUserFollowersResponse> {
  const response = await fetch(`/api/neynar/followers?fid=${fid}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch user followers: ${response.statusText}`);
  }
  return response.json();
}
