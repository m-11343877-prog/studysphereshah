// src/components/comment-section.tsx
"use client";

import Link from 'next/link';
import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type Comment } from "@/lib/types";
import { useTranslation } from "@/hooks/use-translation";
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/contexts/auth-context';
import { addCommentAction, createReportAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Shield, Flag } from 'lucide-react';
import { Badge } from './ui/badge';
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

type CommentSectionProps = {
    comments: Comment[];
    postId: string;
    onCommentPosted: () => void;
};

export default function CommentSection({ comments, postId, onCommentPosted }: CommentSectionProps) {
  const { t } = useTranslation();
  const { user, isLoggedIn } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isReporting, setIsReporting] = React.useState(false);

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  }

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn || !user) {
      toast({ title: "Please log in to comment.", variant: "destructive" });
      return;
    }
    if (!commentText.trim()) {
      toast({ title: "Comment cannot be empty.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      await addCommentAction({
        postId: postId,
        text: commentText,
        authorId: user.id,
      });
      setCommentText('');
      toast({ title: "Comment posted successfully!" });
      onCommentPosted(); // This will trigger a re-fetch in the parent component
    } catch (error) {
      toast({
        title: "Failed to post comment.",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReport = async (commentId: string, creatorId: string) => {
    if (!user) {
      toast({ title: "Please log in to report content.", variant: "destructive" });
      return;
    }
    if (user.id === creatorId) {
      toast({ title: "Cannot Report", description: "You cannot report your own content.", variant: "destructive" });
      return;
    }
    setIsReporting(true);
    try {
      await createReportAction({
        contentType: 'comment',
        contentId: commentId,
        contentCreatorId: creatorId,
        reportedById: user.id
      });
      toast({ title: "Content Reported", description: "Thank you for your feedback. An admin will review this." });
    } catch (error: any) {
      toast({ title: "Reporting Failed", description: error.message || "Could not submit report.", variant: "destructive" });
    } finally {
      setIsReporting(false);
    }
  }

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold font-headline">
        {t('comments.discussion_title')} ({comments.length})
      </h2>
      <div className="space-y-6">
        {comments.map((comment) => {
           const displayRole = comment.author.role === 'admin' ? comment.author.baseRole : comment.author.role;
           const isAuthor = user?.id === comment.authorId;

           return (
              <div key={comment.id} className="flex gap-4">
                <Link href={`/profile/${comment.author.id}`}>
                    <Avatar>
                    <AvatarImage src={comment.author.avatarUrl} alt={comment.author.name} />
                    <AvatarFallback>{comment.author.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                </Link>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <Link href={`/profile/${comment.author.id}`} className="font-semibold hover:underline">{comment.author.name}</Link>
                    {comment.author.role === 'admin' && <Badge className="admin-badge"><Shield className="mr-1 h-3 w-3" />Admin</Badge>}
                    <Badge variant="outline" className="text-xs font-bold">{comment.author.level || 1}</Badge>
                    {displayRole && <Badge variant="outline" className="text-xs capitalize">{displayRole}</Badge>}
                    <p className="text-xs text-muted-foreground">{formatDate(comment.createdAt as string)}</p>
                  </div>
                  <p className="text-foreground/90">{comment.text}</p>
                   {user && !isAuthor && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="mt-1 text-xs h-auto px-2 py-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                                <Flag className="mr-1 h-3 w-3" />
                                Report
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Report this comment?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will flag the comment for review by an administrator.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel disabled={isReporting}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleReport(comment.id, comment.authorId)} disabled={isReporting}>
                                    {isReporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Confirm Report
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
                </div>
              </div>
           );
        })}
      </div>
      
      {isLoggedIn && user ? (
        <div className="pt-6">
          <h3 className="text-lg font-semibold mb-2">{t('comments.join_conversation_title')}</h3>
          <form onSubmit={handleCommentSubmit} className="flex gap-4">
            <Avatar>
              <AvatarImage src={user.avatarUrl} alt={user.displayName} />
              <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea 
                placeholder={t('comments.placeholder')} 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={isSubmitting}
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('comments.post_button')}
                </Button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="pt-6 text-center">
            <p className="text-muted-foreground">
                <Link href="/login" className="text-primary underline">Log in</Link> to join the conversation.
            </p>
        </div>
      )}
    </section>
  );
}
