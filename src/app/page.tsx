// src/app/page.tsx
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getPosts, getDiscussions, getUsers, getMotivations } from '@/lib/firestore-service';
import type { Post, Discussion, User, Motivation } from '@/lib/types';
import PostCard from '@/components/post-card';
import DiscussionCard from '@/components/discussion-card';
import Tasks from '@/components/tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowRight, BookOpen, Loader2, MessageSquare, Trophy, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';

const LeaderboardSnapshot = ({ users }: { users: User[] }) => {
  const getRankColor = (rank: number) => {
    if (rank === 1) return "text-yellow-500 border-yellow-500";
    if (rank === 2) return "text-gray-400 border-gray-400";
    if (rank === 3) return "text-yellow-700 border-yellow-700";
    return "text-muted-foreground";
  };

  return (
    <div className="space-y-4">
      {users.slice(0, 3).map((user, index) => (
        <div key={user.id} className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
          <div className={`flex items-center justify-center h-8 w-8 text-sm font-bold rounded-full border-2 ${getRankColor(index + 1)}`}>
            {index + 1}
          </div>
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.avatarUrl} alt={user.displayName} />
            <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="font-semibold text-foreground truncate">{user.displayName}</p>
            <p className="text-sm text-muted-foreground">{user.points} points</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const MotivationSnapshot = ({ motivations }: { motivations: Motivation[] }) => {
  const [randomMotivation, setRandomMotivation] = useState<Motivation | null>(null);

  useEffect(() => {
    if (motivations.length > 0) {
      const randomIndex = Math.floor(Math.random() * motivations.length);
      setRandomMotivation(motivations[randomIndex]);
    }
  }, [motivations]);

  if (!randomMotivation) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                    <Sparkles className="h-6 w-6 text-primary" />
                    Daily Motivation
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground italic">No motivations posted yet. Be the first!</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <Sparkles className="h-6 w-6 text-primary" />
                Daily Motivation
            </CardTitle>
        </CardHeader>
        <CardContent>
            <blockquote className="italic text-foreground/80">"{randomMotivation.text}"</blockquote>
            <p className="text-right text-sm text-muted-foreground mt-2">- Anonymous</p>
        </CardContent>
    </Card>
  );
};


export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [motivations, setMotivations] = useState<Motivation[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, updateUser } = useAuth();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [fetchedPosts, fetchedDiscussions, fetchedUsers, fetchedMotivations] = await Promise.all([
          getPosts(4),
          getDiscussions(),
          getUsers(),
          getMotivations()
        ]);
        setPosts(fetchedPosts);
        setDiscussions(fetchedDiscussions.slice(0,3));
        setUsers(fetchedUsers);
        setMotivations(fetchedMotivations);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      {/* Hero Section */}
      <section className="text-center bg-card/80 backdrop-blur-sm rounded-2xl p-8 md:p-12 border shadow-sm">
        <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight text-primary mb-4">
          Welcome to StudySphere
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Discover innovative teaching methods, share knowledge, and connect with a vibrant community of educators and learners across Malaysia.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Contributions & Discussions */}
        <div className="lg:col-span-2 space-y-8">
          
          {user && <Tasks user={user} onUpdateUser={updateUser} />}

          {/* Recent Contributions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <BookOpen className="h-6 w-6 text-primary"/>
                Recent Contributions
              </CardTitle>
              <Button variant="ghost" asChild>
                <Link href="/posts">View All <ArrowRight className="ml-2 h-4 w-4"/></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {posts.map(post => <PostCard key={post.id} post={post} />)}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Latest Discussions */}
          <Card>
             <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <MessageSquare className="h-6 w-6 text-primary"/>
                Latest Discussions
              </CardTitle>
              <Button variant="ghost" asChild>
                <Link href="/discussions">View All <ArrowRight className="ml-2 h-4 w-4"/></Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
              ) : (
                <div className="space-y-4">
                  {discussions.map(discussion => <DiscussionCard key={discussion.id} discussion={discussion} />)}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: Leaderboard & Motivation */}
        <div className="lg:col-span-1 space-y-8">
          <Card>
             <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <Trophy className="h-6 w-6 text-primary"/>
                Leaderboard
              </CardTitle>
              <Button variant="ghost" asChild>
                <Link href="/leaderboard">View All <ArrowRight className="ml-2 h-4 w-4"/></Link>
              </Button>
            </CardHeader>
            <CardContent>
               {loading ? (
                 <div className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                 </div>
              ) : (
                <LeaderboardSnapshot users={users} />
              )}
            </CardContent>
          </Card>
          
          {loading ? (
             <Skeleton className="h-48 w-full" />
          ) : (
             <MotivationSnapshot motivations={motivations} />
          )}

        </div>
      </div>
    </div>
  );
}
