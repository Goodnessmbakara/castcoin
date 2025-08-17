import "server-only";
import { NeynarAPIClient, Configuration } from "@neynar/nodejs-sdk";

export interface User {
  fid: number;
  username: string;
  display_name?: string;
  pfp_url?: string;
}

export interface Cast {
  hash: string;
  thread_hash?: string | null;
  parent_hash?: string | null;
  author: {
    fid: number;
    username?: string;
    display_name?: string;
    pfp_url?: string;
  };
  text: string;
  timestamp: string;
}

export interface Reaction {
  type: string;
  fid: number;
}

interface FetchBulkUsersResponse {
  users: User[];
}

interface FetchFeedResponse {
  casts: Cast[];
  next_cursor?: string;
}

interface FetchCastReactionsResponse {
  reactions: unknown[];
  next_cursor?: string;
}

interface FetchUserFollowersResponse {
  users: User[];
  next_cursor?: string;
}

// Lazy client initialization with validation
let neynarClient: NeynarAPIClient | null = null;

function getNeynarClient(): NeynarAPIClient {
  if (neynarClient) {
    return neynarClient;
  }

  const apiKey = process.env.NEYNAR_API_KEY;
  if (!apiKey) {
    throw new Error(
      `Missing required environment variable: NEYNAR_API_KEY\n` +
      `Please ensure NEYNAR_API_KEY is set in your .env.local file.\n` +
      `See .env.local.example for a complete list of required variables.`
    );
  }

  const config = new Configuration({ apiKey });
  neynarClient = new NeynarAPIClient(config);
  return neynarClient;
}

// Fetch user profile(s)
export async function getUserProfile(fid: number): Promise<FetchBulkUsersResponse> {
  const client = getNeynarClient();
  const res = await client.fetchBulkUsers({ fids: [fid] });
  return {
    users: res.users || []
  };
}

// Fetch feeds for a user (casts by user)
export async function getUserCasts(fid: number): Promise<FetchFeedResponse> {
  const client = getNeynarClient();
  const res = await client.fetchFeed({
    feedType: "following",
    fid,
    withRecasts: false,
    limit: 20,
  });
  return {
    casts: res.casts || [],
    next_cursor: undefined
  };
}

// Fetch reactions for a specific cast
export async function getCastReactions(castHash: string): Promise<FetchCastReactionsResponse> {
  const client = getNeynarClient();
  const res = await client.fetchCastReactions({ hash: castHash, types: ["likes"] });
  return {
    reactions: res.reactions || [],
    next_cursor: undefined
  };
}

// Fetch followers
export async function getUserFollowers(fid: number): Promise<FetchUserFollowersResponse> {
  const client = getNeynarClient();
  const res = await client.fetchUserFollowers({ fid, limit: 100, cursor: '' });
  return {
    users: (res.users || []) as unknown as User[],
    next_cursor: undefined
  };
}
