// src/components/post-card.tsx
"use client";

import Link from 'next/link';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Post } from '@/lib/types';
import { Heart, MessageCircle, BookOpen, BrainCircuit, Shield } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { handlePostLikeAction } from '@/app/actions';

type PostCardProps = {
  post: Post;
};

export default function PostCard({ post }: PostCardProps) {
  const { t } = useTranslation();
  const { user, isLoggedIn } = useAuth();
  const { toast } = useToast();

  const [localLikes, setLocalLikes] = useState(post.likesCount || 0);
  const [isLiked, setIsLiked] = useState(user ? (post.likers || []).includes(user.id) : false);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn || !user) {
      toast({ title: "Please log in to like a post.", variant: "destructive" });
      return;
    }

    // Optimistic UI update
    setIsLiked(!isLiked);
    setLocalLikes(isLiked ? localLikes - 1 : localLikes + 1);

    try {
      await handlePostLikeAction({ postId: post.id, userId: user.id });
    } catch (error) {
      // Revert UI on error
      setIsLiked(isLiked);
      setLocalLikes(localLikes);
      toast({ title: "Failed to update like", description: "Please try again.", variant: "destructive" });
    }
  };

  const commentCount = Array.isArray(post.comments) ? post.comments.length : 0;
  const displayRole = post.author.role === 'admin' ? post.author.baseRole : post.author.role;
  
  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 shadow-sm hover:shadow-lg rounded-lg border group hover:-translate-y-1">
      {post.imageUrl && (
        <CardHeader className="p-0 relative">
            <Link href={`/posts/${post.id}`}>
                <div className="relative h-36 w-full">
                    <Image
                        src={post.imageUrl}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                        data-ai-hint={post.imageHint || 'abstract background'}
                    />
                </div>
            </Link>
        </CardHeader>
      )}
      
      <CardContent className="p-4 flex flex-col flex-grow">
        {!post.imageUrl && (
          <div className="flex flex-wrap gap-1 mb-2">
            <Badge variant="outline" className="text-xs">{post.subject}</Badge>
            <Badge variant="outline" className="text-xs">{post.gradeLevel}</Badge>
          </div>
        )}
        <CardTitle className="font-semibold text-base leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            <Link href={`/posts/${post.id}`}>{post.title}</Link>
        </CardTitle>
        <p className="text-xs text-muted-foreground line-clamp-2 flex-grow">{post.content}</p>
      </CardContent>

      <CardFooter className="p-3 pt-0 flex justify-between items-center bg-muted/50">
        <Link href={`/profile/${post.author.id}`} className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
            <AvatarFallback className="text-xs">{post.author.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className='flex items-center gap-1.5'>
            <p className="text-xs font-semibold text-foreground">{post.author.name}</p>
            {post.author.role === 'admin' && <Badge className="admin-badge text-[10px] px-1.5 py-0"><Shield className="h-2.5 w-2.5 mr-0.5"/>A</Badge>}
            <Badge variant="outline" className="text-[10px] font-bold px-1.5 py-0">{post.author.level || 1}</Badge>
            {displayRole && <Badge variant="outline" className="text-[10px] capitalize px-1.5 py-0">{displayRole}</Badge>}
          </div>
        </Link>
         <div className="flex items-center gap-3 text-muted-foreground">
            <button onClick={handleLike} className={cn("flex items-center gap-1 text-xs transition-colors", isLiked ? "text-red-500" : "hover:text-red-500")}>
                <Heart className={cn("h-3 w-3", isLiked && "fill-current")} />
                {localLikes}
            </button>
            <Link href={`/posts/${post.id}`} className="flex items-center gap-1 text-xs hover:text-primary">
                <MessageCircle className="h-3 w-3" />
                {commentCount}
            </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
