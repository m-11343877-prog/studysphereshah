// src/app/discussions/[id]/page.tsx
"use client";

import * as React from 'react';
import { getDiscussion } from '@/lib/firestore-service';
import { notFound, useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ChevronLeft, Loader2, Shield, Flag } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { Discussion, DiscussionMessage } from '@/lib/types';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { createReplyAction, createReportAction } from '@/app/actions';
import { Card, CardContent } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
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

export default function DiscussionDetailPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { user, isLoggedIn } = useAuth();
  const { toast } = useToast();
  
  const [discussion, setDiscussion] = React.useState<Discussion | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [reply, setReply] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isReporting, setIsReporting] = React.useState(false);

  const fetchDiscussion = React.useCallback(async () => {
    setLoading(true);
    const fetchedDiscussion = await getDiscussion(id);
    if (fetchedDiscussion) {
        setDiscussion(fetchedDiscussion);
    } else {
        notFound();
    }
    setLoading(false);
  }, [id]);

  React.useEffect(() => {
    if (!id) return;
    fetchDiscussion();
  }, [id, fetchDiscussion]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn || !user) {
      toast({ title: "Please log in to reply.", variant: "destructive" });
      return;
    }
    if (!reply.trim()) {
      toast({ title: "Reply cannot be empty.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      await createReplyAction({
        discussionId: id,
        text: reply,
        authorId: user.id,
      });
      setReply('');
      toast({ title: "Reply posted successfully!" });
      // Re-fetch discussion to show the new reply
      await fetchDiscussion();
    } catch (error) {
      toast({ title: "Failed to post reply.", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleReport = async (contentType: 'discussion' | 'reply', contentId: string, creatorId: string) => {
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
        contentType,
        contentId,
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


  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  }

  if (loading || !discussion) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  const originalPost: DiscussionMessage | undefined = discussion.messages[0];
  const replies: DiscussionMessage[] = discussion.messages.slice(1);
  const isDiscussionAuthor = user?.id === discussion.author.id;

  const AuthorDisplay = ({ author }: { author: DiscussionMessage['author'] }) => {
    const displayRole = author.role === 'admin' ? author.baseRole : author.role;
    return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{t('discussion_detail.started_by')}</span>
            <Link href={`/profile/${author.id}`} className="flex items-center gap-2 hover:underline">
                <Avatar className="h-6 w-6">
                <AvatarImage src={author.avatarUrl} alt={author.name} />
                <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-foreground">{author.name}</span>
            </Link>
            {author.role === 'admin' && <Badge className="admin-badge"><Shield className="mr-1 h-3 w-3" />Admin</Badge>}
             <Badge variant="outline" className="text-xs font-bold">{author.level || 1}</Badge>
            {displayRole && <Badge variant="outline" className="text-xs capitalize">{displayRole}</Badge>}
            <span>{t('discussion_detail.on')} {formatDate(discussion.createdAt as string)}</span>
        </div>
    );
  };

  const MessageDisplay = ({ message, isOP = false }: { message: DiscussionMessage, isOP?: boolean }) => {
    const displayRole = message.author.role === 'admin' ? message.author.baseRole : message.author.role;
    const isAuthor = user?.id === message.author.id;

    return (
        <div className="flex gap-4">
            <Link href={`/profile/${message.author.id}`}>
                <Avatar className="h-10 w-10">
                    <AvatarImage src={message.author.avatarUrl} alt={message.author.name} />
                    <AvatarFallback>{message.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex-1">
                <div className="flex items-baseline gap-2">
                <Link href={`/profile/${message.author.id}`} className="font-semibold hover:underline">{message.author.name}</Link>
                {message.author.role === 'admin' && <Badge className="admin-badge"><Shield className="mr-1 h-3 w-3" />Admin</Badge>}
                <Badge variant="outline" className="text-xs font-bold">{message.author.level || 1}</Badge>
                {displayRole && <Badge variant="outline" className="text-xs capitalize">{displayRole}</Badge>}
                <p className="text-xs text-muted-foreground">{formatDate(message.createdAt as string)}</p>
                </div>
                <div className="prose prose-sm max-w-none text-foreground/90 mt-2">
                    <p>{message.text}</p>
                </div>
                 {user && !isAuthor && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="mt-2 text-xs h-auto px-2 py-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                                <Flag className="mr-1 h-3 w-3" />
                                Report
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Report this content?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will flag the content for review by an administrator.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel disabled={isReporting}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleReport(isOP ? 'discussion' : 'reply', isOP ? discussion.id : message.id, message.author.id)} disabled={isReporting}>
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
  };


  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" asChild>
          <Link href="/discussions">
            <ChevronLeft className="mr-2 h-4 w-4" />
            {t('discussion_detail.back_button')}
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        <header className="space-y-2">
           <Badge variant="secondary">{discussion.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight text-primary">
            {discussion.title}
          </h1>
          <AuthorDisplay author={discussion.author} />
        </header>
        
        {originalPost && (
            <Card className="bg-muted/30 border-primary/20">
                <CardContent className="p-6">
                    <MessageDisplay message={originalPost} isOP={true} />
                </CardContent>
            </Card>
        )}
        
        <Separator />
        
        <div className="space-y-8">
           {replies.length > 0 && (
                <h3 className="text-xl font-semibold -mb-4">Replies ({replies.length})</h3>
            )}
          {replies.map((message) => (
            <MessageDisplay key={message.id} message={message} />
          ))}
        </div>

        <Separator />

        {isLoggedIn && user && (
            <div className="pt-6">
                <h3 className="text-xl font-semibold mb-4">{t('discussion_detail.post_reply_title')}</h3>
                <form onSubmit={handleReplySubmit} className="flex gap-4">
                    <Avatar>
                        <AvatarImage src={user.avatarUrl} alt={user.displayName} />
                        <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                        <Textarea 
                          placeholder={t('discussion_detail.reply_placeholder')} 
                          className="min-h-[120px]"
                          value={reply}
                          onChange={(e) => setReply(e.target.value)}
                          disabled={isSubmitting}
                        />
                        <div className="flex justify-end">
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {t('discussion_detail.post_reply_button')}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        )}
      </div>
    </div>
  );
}
