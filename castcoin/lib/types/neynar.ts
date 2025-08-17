// Neynar API Response Types
// These interfaces match the actual Neynar SDK response structures

export interface User {
  fid: number;
  username: string;
  display_name?: string;
  pfp_url?: string;
  profile?: {
    bio?: {
      text?: string;
    };
  };
  follower_count?: number;
  following_count?: number;
  verifications?: string[];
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
  reactions?: {
    likes?: number;
    recasts?: number;
  };
  replies?: {
    count: number;
  };
  recasts?: {
    count: number;
  };
  likes?: {
    count: number;
  };
}

export interface Reaction {
  type: string;
  fid: number;
  fname?: string;
  username?: string;
  display_name?: string;
  pfp_url?: string;
  timestamp: string;
}

export interface FetchBulkUsersResponse {
  users: User[];
}

export interface FetchFeedResponse {
  casts: Cast[];
  next_cursor?: string;
}

export interface FetchCastReactionsResponse {
  reactions: Reaction[];
  next_cursor?: string;
}

export interface FetchUserFollowersResponse {
  users: User[];
  next_cursor?: string;
}



// Reaction Type enum
export enum ReactionType {
  Like = "like",
  Recast = "recast",
  All = "all"
}
