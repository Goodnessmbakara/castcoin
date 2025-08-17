"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Button } from "./components/DemoComponents";
import { getUserProfile, getUserCasts, getCastReactions, getUserFollowers } from "../lib/neynar-client";
import type { User, Cast, Reaction } from "../lib/neynar";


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
  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  

  // Simulate backend/API integration
  // Connect user and fetch Farcaster data
  const connectUser = async () => {
    // Clear previous errors and warnings
    setError(null);
    setWarning(null);
    
    // Input validation
    const trimmedFid = fid.trim();
    if (!trimmedFid) {
      setError("Please enter your Farcaster FID");
      return;
    }
    
    const fidNumber = Number(trimmedFid);
    if (isNaN(fidNumber) || !Number.isInteger(fidNumber) || fidNumber <= 0) {
      setError("Please enter a valid positive Farcaster FID (numbers only)");
      return;
    }
    
    setIsLoading(true);
    setLoadingStep("Connecting to Farcaster...");
    
    try {
    
    let userProfile: User | null = null;
    let coins = 0;
    let followers: Follower[] = [];
    
    // Fetch profile with individual error handling
    setLoadingStep("Fetching your profile...");
    try {
      const userProfileRes = await getUserProfile(fidNumber);
      userProfile = userProfileRes.users?.[0] || null;
      if (userProfile) {
        setProfile({
          fid: userProfile.fid,
          username: userProfile.username,
          displayName: userProfile.display_name,
          pfpUrl: userProfile.pfp_url,
        });
        // Only switch to wallet and set connected after successful profile fetch
        setConnected(true);
        setActiveTab("wallet");
      } else {
        setError("User profile not found. Please check your FID and try again.");
        return;
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      setError("Failed to fetch user profile. Please check your FID and try again.");
      return;
    }
    
    // Fetch casts with individual error handling
    setLoadingStep("Fetching your casts and reactions...");
    try {
      const castsRes = await getUserCasts(fidNumber);
      const casts: Cast[] = castsRes.casts || [];
      
      // Calculate coins for casts and replies
      for (const cast of casts) {
        coins += 5; // Cast
        if (cast.parent_hash) coins += 3; // Reply
      }
      
      // Fetch reactions for all casts in parallel
      const reactionPromises = casts.map(cast => getCastReactions(cast.hash));
      const reactionResults = await Promise.allSettled(reactionPromises);
      
      // Sum likes safely with comprehensive null/undefined checks
      for (const result of reactionResults) {
        if (result.status === 'fulfilled') {
          const reactionsRes = result.value;
          if (reactionsRes && reactionsRes.reactions && Array.isArray(reactionsRes.reactions)) {
            const likes = reactionsRes.reactions.filter((r: Reaction) => r && r.type === 'like').length || 0;
            coins += likes * 2;
          }
        } else {
          console.error("Error fetching reactions:", result.reason as Error);
          // Continue with other reactions even if some fail
        }
      }
    } catch (error) {
      console.error("Error fetching user casts:", error);
      setWarning("Could not fetch your casts. Your profile is connected but coin calculation may be incomplete.");
      // Continue without casts data
    }
    
    // Add login bonus
    coins += 10;
    setCoinBalance(coins);
    
    // Fetch followers with individual error handling
    setLoadingStep("Fetching your followers...");
    try {
      const followersRes = await getUserFollowers(fidNumber);
      const followersRaw: User[] = followersRes.users || [];
      followers = followersRaw.map((f: User) => ({
        fid: f.fid,
        username: f.username || `@${f.fid}`,
      }));
    } catch (error) {
      console.error("Error fetching followers:", error);
      setWarning("Could not fetch your followers. Your profile is connected but friends leaderboard may be incomplete.");
      // Continue without followers data
    }
    
    // Update friends leaderboard with functional updater
    setFriendsLeaderboard(() => [
      ...followers.slice(0, 2).map((f: Follower) => ({
        user: f.username,
        coins: Math.floor(Math.random() * 1000),
      })),
      { user: userProfile?.username || "@you", coins },
    ]);

    // Badges with functional updaters to prevent race conditions
    if (coins >= 1000) {
      setBadges(prev => prev.includes("Gold") ? prev : [...prev, "Gold"]);
    } else if (coins >= 500) {
      setBadges(prev => prev.includes("Silver") ? prev : [...prev, "Silver"]);
    } else if (coins >= 100) {
      setBadges(prev => prev.includes("Bronze") ? prev : [...prev, "Bronze"]);
    }
    
  } finally {
    setIsLoading(false);
    setLoadingStep("");
  }
  };

  // Simulate earning coins
  const earnCoins = useCallback((type: "cast" | "reply" | "like" | "login" | "mission") => {
    let add = 0;
    if (type === "cast") add = 5;
    if (type === "reply") add = 3;
    if (type === "like") add = 2;
    if (type === "login") add = 10;
    if (type === "mission") add = 20;
    
    setCoinBalance(prev => {
      const newBalance = prev + add;
      
      // Update badges with functional updaters to prevent race conditions
      if (newBalance >= 1000) {
        setBadges(prevBadges => prevBadges.includes("Gold") ? prevBadges : [...prevBadges, "Gold"]);
      } else if (newBalance >= 500) {
        setBadges(prevBadges => prevBadges.includes("Silver") ? prevBadges : [...prevBadges, "Silver"]);
      } else if (newBalance >= 100) {
        setBadges(prevBadges => prevBadges.includes("Bronze") ? prevBadges : [...prevBadges, "Bronze"]);
      }
      
      return newBalance;
    });
    
    setTodayEarnings(prev => prev + add);
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 1200);
  }, []);

  // Simulate leaderboard
  useEffect(() => {
    if (connected) return; // don't override after real data loads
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
  }, [coinBalance, connected, earnCoins]);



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
              disabled={isLoading}
            />
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            {warning && (
              <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                ⚠️ {warning}
              </div>
            )}
            <Button 
              variant="primary" 
              size="lg" 
              onClick={connectUser}
              disabled={isLoading}
            >
              {isLoading ? "Connecting..." : "Connect Farcaster"}
            </Button>
            {isLoading && (
              <div className="mt-4 text-sm text-gray-600">
                {loadingStep}
              </div>
            )}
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
              {isLoading && (
                <div className="mb-3 p-2 bg-blue-50 text-sm text-blue-700 rounded">{loadingStep}</div>
              )}
              {error && (
                <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {error}
                </div>
              )}
              {warning && (
                <div className="p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                  ⚠️ {warning}
                </div>
              )}
              <div className="bg-[var(--app-card-bg)] rounded-xl p-4 shadow relative overflow-hidden">
                <h2 className="text-lg font-semibold mb-2">Your CastCoin Wallet</h2>
                {profile && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {profile.pfpUrl && (
                        <img src={profile.pfpUrl} alt="Profile" className="w-10 h-10 rounded-full" />
                      )}
                      <div>
                        <div className="font-semibold">{profile.displayName || profile.username}</div>
                        <div className="text-sm text-gray-600">@{profile.username}</div>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-4xl">🪙</span>
                  <div className="text-3xl font-bold text-[var(--app-accent)]">{coinBalance} CastCoins</div>
                </div>
                <div className="mt-2 text-green-600 font-semibold">+{todayEarnings} CastCoins today 🚀</div>
                <div className="mt-2">Daily streak: <span className="font-semibold">{dailyStreak}</span></div>
                <div className="mt-2">Badges: {badges.length === 0 ? "None yet" : badges.map(b => <span key={b} className="px-2 py-1 bg-yellow-200 rounded mr-2">{b} {b === "Gold" ? "👑" : b === "Silver" ? "🥈" : "🥉"}</span>)}</div>
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => earnCoins("cast")} disabled={isLoading}>Cast (+5)</Button>
                  <Button onClick={() => earnCoins("reply")} disabled={isLoading}>Reply (+3)</Button>
                  <Button onClick={() => earnCoins("like")} disabled={isLoading}>Like (+2)</Button>
                </div>
                <div className="mt-4">
                  <Button variant="outline" onClick={() => setActiveTab("leaderboard")} disabled={isLoading}>View Leaderboard</Button>
                  <Button variant="ghost" onClick={() => alert(`Shared your score: ${coinBalance} CastCoins!`)} disabled={isLoading}>Share as Cast</Button>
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
