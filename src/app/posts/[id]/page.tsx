// src/app/posts/[id]/page.tsx
"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Post } from '@/lib/types';
import { getPost } from '@/lib/firestore-service';
import { notFound, useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import CommentSection from '@/components/comment-section';
import { Separator } from '@/components/ui/separator';
import { Loader2, BookOpen, BrainCircuit, Trash2, Shield, Flag } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import Link from 'next/link';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deletePostAction, createReportAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export default function PostDetailPage() {
  const { t } = useTranslation();
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const id = params.id as string;
  const { user: currentUser } = useAuth();
  
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReporting, setIsReporting] = useState(false);

  const fetchPost = useCallback(async () => {
    setLoading(true);
    try {
      const fetchedPost = await getPost(id);
      if (fetchedPost) {
        setPost(fetchedPost);
      } else {
        notFound();
      }
    } catch (error) {
      console.error("Failed to fetch post:", error);
      notFound();
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    fetchPost();
  }, [id, fetchPost]);

  const handleDeletePost = async () => {
    if (!post || !currentUser || currentUser.id !== post.authorId) {
      toast({ title: "Error", description: "You are not authorized to delete this post.", variant: "destructive" });
      return;
    }
    setIsDeleting(true);
    try {
      await deletePostAction({ postId: post.id, authorId: currentUser.id });
      toast({ title: "Success", description: "Your contribution has been deleted." });
      // The action will redirect, but we can push here as a fallback
      router.push('/posts');
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete the post. Please try again.", variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReportPost = async () => {
    if (!post || !currentUser) {
        toast({ title: "Error", description: "You must be logged in to report content.", variant: "destructive" });
        return;
    }
     if (currentUser.id === post.authorId) {
      toast({ title: "Cannot Report", description: "You cannot report your own content.", variant: "destructive" });
      return;
    }

    setIsReporting(true);
    try {
      await createReportAction({
        contentType: 'post',
        contentId: post.id,
        contentCreatorId: post.authorId,
        reportedById: currentUser.id
      });
      toast({ title: "Content Reported", description: "Thank you for your feedback. An admin will review this post." });
    } catch (error: any) {
      toast({ title: "Reporting Failed", description: error.message || "Could not submit report. Please try again.", variant: "destructive" });
    } finally {
      setIsReporting(false);
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!post) {
    return notFound();
  }
  
  const isAuthor = currentUser?.id === post.authorId;
  const displayRole = post.author.role === 'admin' ? post.author.baseRole : post.author.role;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
        {post.imageUrl && (
            <div className="relative h-64 w-full bg-muted">
                <Image
                    src={post.imageUrl}
                    alt={post.title}
                    fill
                    className="object-cover"
                    data-ai-hint={post.imageHint}
                />
            </div>
        )}
        <div className="p-6 md:p-8">
          <header className="mb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="secondary">{post.subject}</Badge>
                    <Badge variant="secondary">{post.gradeLevel}</Badge>
                    <Badge variant="secondary">{post.type === 'method' ? t('post.type_method') : t('post.type_knowledge')}</Badge>
                </div>
                <div className="flex items-center gap-2">
                    {isAuthor && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm" className="flex items-center gap-2">
                                    <Trash2 className="h-4 w-4" />
                                    <span>Delete</span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your contribution
                                    and remove your data from our servers.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeletePost} disabled={isDeleting}>
                                    {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Continue
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                    {currentUser && !isAuthor && (
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm" className="flex items-center gap-2 text-destructive border-destructive/50 hover:bg-destructive/10">
                                    <Flag className="h-4 w-4" />
                                    <span>Report</span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Report this post?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to report this contribution? This will flag it for review by an administrator.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={isReporting}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleReportPost} disabled={isReporting}>
                                        {isReporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Confirm Report
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight text-primary">
              {post.title}
            </h1>
            <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
              <Link href={`/profile/${post.author.id}`} className="flex items-center gap-2 hover:underline">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-foreground">{post.author.name}</span>
              </Link>
                {post.author.role === 'admin' && <Badge className="admin-badge"><Shield className="mr-1 h-3 w-3" />Admin</Badge>}
                <Badge variant="outline" className="text-xs font-bold">{post.author.level || 1}</Badge>
              {displayRole && <Badge variant="outline" className="text-xs capitalize">{displayRole}</Badge>}
              <span>•</span>
              <time dateTime={post.createdAt as string}>
                {format(new Date(post.createdAt as string), 'MMMM d, yyyy')}
              </time>
            </div>
          </header>
          <article className="prose prose-lg dark:prose-invert max-w-none mb-8">
            <ReactMarkdown
                components={{
                    a: ({node, ...props}) => <a className="text-primary hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                    img: ({node, ...props}) => {
                      if (!props.src) return null;
                      // Data URIs can be very long, so we check if it's a data URI before assuming width/height
                      const isDataUri = props.src.startsWith('data:');
                      return (
                        <span className="block relative my-4 aspect-video">
                          <Image 
                            src={props.src}
                            alt={props.alt || ''}
                            fill
                            className="rounded-md object-contain"
                            unoptimized={isDataUri}
                          />
                        </span>
                      );
                    },
                }}
            >
                {post.content}
            </ReactMarkdown>
          </article>
          
          <Separator className="my-8" />
          
          <CommentSection 
            comments={post.comments || []} 
            postId={post.id}
            onCommentPosted={fetchPost}
          />
        </div>
      </div>
    </div>
  );
}
