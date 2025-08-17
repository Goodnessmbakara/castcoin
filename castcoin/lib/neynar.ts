// import { NeynarAPIClient } from "@neynar/nodejs-sdk";

// const client = new NeynarAPIClient({ apiKey: "782F54C5-AD11-46C7-98CD-05D365F8B263" });

// // Fetch user profile by Farcaster FID
// export async function getUserProfile(fid: number) {
// 	return await client.getUser(fid);
// }

// // Fetch user casts (posts)
// export async function getUserCasts(fid: number) {
// 	return await client.getCastsByFid(fid);
// }

// // Fetch reactions (likes) for a cast
// export async function getCastReactions(hash: string) {
// 	return await client.getReactionsByCastHash(hash);
// }

// // Fetch user followers (for friends leaderboard)
// export async function getUserFollowers(fid: number) {
// 	return await client.getFollowers(fid);
// }



import { NeynarAPIClient, Configuration } from "@neynar/nodejs-sdk";

const config = new Configuration({ apiKey: process.env.NEYNAR_API_KEY! });
const client = new NeynarAPIClient(config);

// Fetch user profile(s)
export async function getUserProfile(fid: number) {
  return client.fetchBulkUsers({ fids: [fid], viewerFid: fid });
}

// Fetch feeds for a user (casts by user)
export async function getUserCasts(fid: number) {
  return client.fetchFeed({
  feedType: "following", // adjust according to needs
    fid,
    withRecasts: false,
    limit: 20,
  });
}

// Fetch reactions for a specific cast
export async function getCastReactions(hash: string) {
  return client.fetchCastReactions({ hash, types: ["all"] }); // or use actual ReactionType
}

// Fetch followers
export async function getUserFollowers(fid: number) {
  return client.fetchUserFollowers({ fid, limit: 100, cursor: '' });
}
