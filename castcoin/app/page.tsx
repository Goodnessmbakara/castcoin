"use client";

import React, { useState, useEffect } from "react";
import { Button } from "./components/DemoComponents";
import { getUserProfile, getUserCasts, getCastReactions, getUserFollowers } from "../lib/neynar";


interface Profile {
  fid: number;
  username: string;
  displayName?: string;
  pfpUrl?: string;
}

interface LeaderboardEntry {
  user: string;
  coins: number;
}

interface Follower {
  fid: number;
  username: string;
}

// interface Reaction {
//   type: string;
//   fid: number;
// }

export default function CastCoinApp() {
  // Simulated user and engagement data
  const [coinBalance, setCoinBalance] = useState(0);
  const [fid, setFid] = useState<string>("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<string[]>([]);
  const [dailyStreak] = useState(1);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [friendsLeaderboard, setFriendsLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState("entry");
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [userRank] = useState(45);
  const [showAnimation, setShowAnimation] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  // Simulate user connection
  const [connected, setConnected] = useState(false);
  

  // Simulate backend/API integration
  // Connect user and fetch Farcaster data
  const connectUser = async () => {
    if (!fid) return alert("Please enter your Farcaster FID");
    setConnected(true);
    setActiveTab("wallet");
    // Fetch profile
    const userProfileRes = await getUserProfile(Number(fid));
    const userProfile = userProfileRes.users?.[0] || null;
    setProfile(userProfile ? {
      fid: userProfile.fid,
      username: userProfile.username,
      displayName: userProfile.display_name,
      pfpUrl: userProfile.pfp_url,
    } : null);
    // Fetch casts
    const castsRes = await getUserCasts(Number(fid));
    const casts = castsRes.casts || [];
    // Calculate coins for casts and replies
    let coins = 0;
    for (const cast of casts) {
      coins += 5; // Cast
      if (cast.parent_hash) coins += 3; // Reply
  // Fetch reactions for each cast
  const reactionsRes = await getCastReactions(cast.hash);
  const likes = reactionsRes.reactions?.filter((r) => r.reaction_type === "like").length;
  coins += likes * 2;
    }
    // Daily login bonus
   coins += 10;
    setCoinBalance(coins);
    // Fetch followers for friends leaderboard
    const followersRes = await getUserFollowers(Number(fid));
    const followersRaw = followersRes.users || [];
    const followers: Follower[] = followersRaw.map((f: any) => ({
      fid: f.fid,
      username: f.username || f.display_name || "unknown",
    }));
    setFriendsLeaderboard([
      ...followers.slice(0, 2).map((f: Follower) => ({
        user: f.username,
        coins: Math.floor(Math.random() * 1000),
      })),
      { user: userProfile?.username || "@you", coins },
    ]);

    // Badges
    if (coins >= 1000 && !badges.includes("Gold")) setBadges([...badges, "Gold"]);
    else if (coins >= 500 && !badges.includes("Silver")) setBadges([...badges, "Silver"]);
    else if (coins >= 100 && !badges.includes("Bronze")) setBadges([...badges, "Bronze"]);
  };

  // Simulate earning coins
  const earnCoins = (type: "cast" | "reply" | "like" | "login" | "mission") => {
    let add = 0;
    if (type === "cast") add = 5;
    if (type === "reply") add = 3;
    if (type === "like") add = 2;
    if (type === "login") add = 10;
    if (type === "mission") add = 20;
    const newBalance = coinBalance + add;
    setCoinBalance(newBalance);
    setTodayEarnings(todayEarnings + add);
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 1200);
    if (newBalance >= 1000 && !badges.includes("Gold")) setBadges([...badges, "Gold"]);
    else if (newBalance >= 500 && !badges.includes("Silver")) setBadges([...badges, "Silver"]);
    else if (newBalance >= 100 && !badges.includes("Bronze")) setBadges([...badges, "Bronze"]);
  };

  // Simulate leaderboard
  useEffect(() => {
    setLeaderboard([
      { user: "@alice", coins: 1200 },
      { user: "@bob", coins: 900 },
      { user: "@carol", coins: 800 },
      { user: "@dave", coins: 700 },
      { user: "@eve", coins: 650 },
      { user: "@frank", coins: 600 },
      { user: "@grace", coins: 550 },
      { user: "@heidi", coins: 500 },
      { user: "@ivan", coins: 450 },
      { user: "@judy", coins: 400 },
    ]);
    setFriendsLeaderboard([
      { user: "@bob", coins: 900 },
      { user: "@carol", coins: 800 },
      { user: "@you", coins: coinBalance },
    ]);
  }, [coinBalance]);

  // Simulate daily login bonus
  useEffect(() => {
    earnCoins("login");
  }, []);

  // Entry Frame
  if (activeTab === "entry") {
    return (
      <div className="flex flex-col min-h-screen font-sans text-[var(--app-foreground)] mini-app-theme from-[var(--app-background)] to-[var(--app-gray)]">
        <div className="w-full max-w-md mx-auto px-4 py-3 flex flex-col items-center justify-center h-screen">
          <div className="bg-[var(--app-card-bg)] rounded-xl p-6 shadow text-center">
            <h1 className="text-3xl font-bold text-[var(--app-accent)] mb-2">Claim your CastCoins profile</h1>
            <p className="mb-4 text-lg">Connect your Farcaster ID (FID) to start earning coins for engagement!</p>
            <input
              type="number"
              placeholder="Enter your Farcaster FID"
              value={fid}
              onChange={e => setFid(e.target.value)}
              className="mb-4 px-3 py-2 rounded border w-full"
            />
            <Button variant="primary" size="lg" onClick={connectUser}>Connect Farcaster</Button>
          </div>
        </div>
      </div>
    );
  }

  // Main App UI
  return (
    <div className="flex flex-col min-h-screen font-sans text-[var(--app-foreground)] mini-app-theme from-[var(--app-background)] to-[var(--app-gray)]">
      <div className="w-full max-w-md mx-auto px-4 py-3">
        <header className="flex justify-between items-center mb-3 h-11">
          <h1 className="text-2xl font-bold text-[var(--app-accent)]">CastCoin</h1>
          <nav className="flex gap-2">
            <Button variant={activeTab === "wallet" ? "primary" : "ghost"} size="sm" onClick={() => setActiveTab("wallet")}>Wallet</Button>
            <Button variant={activeTab === "leaderboard" ? "primary" : "ghost"} size="sm" onClick={() => setActiveTab("leaderboard")}>Leaderboard</Button>
            <Button variant={activeTab === "store" ? "primary" : "ghost"} size="sm" onClick={() => setActiveTab("store")}>Store</Button>
            <Button variant={activeTab === "missions" ? "primary" : "ghost"} size="sm" onClick={() => setActiveTab("missions")}>Missions</Button>
            <Button variant={activeTab === "challenge" ? "primary" : "ghost"} size="sm" onClick={() => setActiveTab("challenge")}>Challenge</Button>
          </nav>
        </header>
        <main className="flex-1">
          {activeTab === "wallet" && (
            <section className="space-y-4">
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow relative overflow-hidden">
                <h2 className="text-lg font-semibold mb-2">Your CastCoin Wallet</h2>
                <div className="flex items-center gap-2">
                  <span className="text-4xl">🪙</span>
                  <div className="text-3xl font-bold text-[var(--app-accent)]">{coinBalance} CastCoins</div>
                </div>
                <div className="mt-2 text-green-600 font-semibold">+{todayEarnings} CastCoins today 🚀</div>
                <div className="mt-2">Daily streak: <span className="font-semibold">{dailyStreak}</span></div>
                <div className="mt-2">Badges: {badges.length === 0 ? "None yet" : badges.map(b => <span key={b} className="px-2 py-1 bg-yellow-200 rounded mr-2">{b} {b === "Gold" ? "👑" : b === "Silver" ? "🥈" : "🥉"}</span>)}</div>
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => earnCoins("cast")}>Cast (+5)</Button>
                  <Button onClick={() => earnCoins("reply")}>Reply (+3)</Button>
                  <Button onClick={() => earnCoins("like")}>Like (+2)</Button>
                </div>
                <div className="mt-4">
                  <Button variant="outline" onClick={() => setActiveTab("leaderboard")}>View Leaderboard</Button>
                  <Button variant="ghost" onClick={() => alert(`Shared your score: ${coinBalance} CastCoins!`)}>Share as Cast</Button>
                </div>
                {showAnimation && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-bounce">
                    <span className="text-5xl">🪙🪙🪙</span>
                  </div>
                )}
              </div>
            </section>
          )}
          {activeTab === "leaderboard" && (
            <section className="space-y-4">
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow">
                <h2 className="text-lg font-semibold mb-2">Global Leaderboard (Weekly)</h2>
                <ol className="list-decimal ml-6">
                  {leaderboard.map((entry, i) => (
                    <li key={entry.user} className="mb-1 font-medium">{i+1}. {entry.user} - {entry.coins} CastCoins</li>
                  ))}
                </ol>
                <div className="mt-2 text-sm">You are #{userRank} this week.</div>
                <Button variant="outline" onClick={() => alert("Flex your CastCoins!")}>Share Leaderboard</Button>
                <div className="mt-2 text-yellow-600 font-bold">Top Engager of the Week: @alice</div>
              </div>
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow">
                <h2 className="text-lg font-semibold mb-2">Friends Leaderboard</h2>
                <ol className="list-decimal ml-6">
                  {friendsLeaderboard.map((entry, i) => (
                    <li key={entry.user} className="mb-1 font-medium">{i+1}. {entry.user} - {entry.coins} CastCoins</li>
                  ))}
                </ol>
              </div>
            </section>
          )}
          {activeTab === "store" && (
            <section className="space-y-4">
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow">
                <h2 className="text-lg font-semibold mb-2">Redemption Store</h2>
                <div className="mb-2">Redeem CastCoins for profile flair, badges, or silly titles!</div>
                <Button variant="outline" onClick={() => alert("Redeemed by @you: Gold Crown 👑!")}>Redeem Gold Crown (500)</Button>
                <Button variant="outline" onClick={() => alert("Redeemed by @you: Collectible Sticker!")}>Redeem Sticker (200)</Button>
              </div>
            </section>
          )}
          {activeTab === "missions" && (
            <section className="space-y-4">
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow">
                <h2 className="text-lg font-semibold mb-2">Daily Missions</h2>
                <div className="mb-2">Complete missions for bonus CastCoins!</div>
                <Button variant="outline" onClick={() => earnCoins("mission")}>Reply to 3 new people (+20)</Button>
                <Button variant="outline" onClick={() => earnCoins("cast")}>Post a meme cast (+15)</Button>
              </div>
            </section>
          )}
          {activeTab === "challenge" && (
            <section className="space-y-4">
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow text-center">
                <h2 className="text-lg font-semibold mb-2">Challenge a Friend</h2>
                <div className="mb-2">Start a 1v1 engagement battle!</div>
                <Button variant="primary" onClick={() => setShowChallenge(true)}>Challenge Now</Button>
                {showChallenge && (
                  <div className="mt-4 p-2 bg-yellow-100 rounded">I earned {coinBalance} CastCoins this week, can you beat me?</div>
                )}
              </div>
            </section>
          )}
        </main>
        <footer className="mt-2 pt-4 flex justify-center">
          <span className="text-xs text-[var(--ock-text-foreground-muted)]">Boosting Farcaster engagement with CastCoin</span>
        </footer>
      </div>
    </div>
  );
}
