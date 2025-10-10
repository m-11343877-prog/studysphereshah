// src/app/actions.ts
'use server';

import { z } from 'zod';
import { createPost, getUser, createDiscussion, addReplyToDiscussion, updateDiscussionVote, addCommentToPost, deletePost, updatePostLike, createTeacherApplication, purchaseItem as purchaseItemFromDb, createReport, createMotivation } from '@/lib/firestore-service';
import type { User } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const postSchema = z.object({
  title: z.string(),
  subject: z.string(),
  gradeLevel: z.string(),
  type: z.enum(["method", "knowledge"]),
  content: z.string(),
  authorId: z.string(),
  image: z.string().optional(), // Now a base64 string
});

export async function submitPost(values: z.infer<typeof postSchema>) {
  const author = await getUser(values.authorId);

  if (!author) {
    throw new Error('User not found.');
  }
  
  const validation = postSchema.safeParse(values);
  if (!validation.success) {
    throw new Error('Invalid input.');
  }

  const newPostData = {
    title: values.title,
    content: values.content,
    subject: values.subject,
    gradeLevel: values.gradeLevel,
    type: values.type,
    authorId: author.id,
    author: author,
    imageUrl: values.image, // undefined if not provided
    imageHint: values.image ? `${values.subject} ${values.type}`.toLowerCase() : undefined,
  };

  const newPostId = await createPost(newPostData);
  
  // Revalidate the posts page to show the new post
  revalidatePath('/posts');
  revalidatePath('/');
  
  // Return the new post ID instead of redirecting
  return { newPostId };
}


const discussionSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters."),
    category: z.string().min(1, "Please select a category."),
    message: z.string().min(10, "Message must be at least 10 characters."),
    authorId: z.string(),
});

export async function createDiscussionAction(values: z.infer<typeof discussionSchema>) {
  const author = await getUser(values.authorId);

  if (!author) {
    throw new Error('User not found.');
  }
  
  const validation = discussionSchema.safeParse(values);
  if (!validation.success) {
    throw new Error('Invalid input.');
  }

  const newDiscussionId = await createDiscussion({
    title: values.title,
    category: values.category,
    message: values.message,
    author: author,
  });

  revalidatePath('/discussions');
  revalidatePath(`/discussions/${newDiscussionId}`);
  return newDiscussionId;
}

const replySchema = z.object({
    discussionId: z.string(),
    text: z.string().min(1, "Reply cannot be empty."),
    authorId: z.string(),
});

export async function createReplyAction(values: z.infer<typeof replySchema>) {
    const author = await getUser(values.authorId);
    if (!author) {
        throw new Error('User not found.');
    }

    const validation = replySchema.safeParse(values);
    if (!validation.success) {
        throw new Error('Invalid input.');
    }

    await addReplyToDiscussion({
        discussionId: values.discussionId,
        text: values.text,
        author: author,
    });
    
    // Revalidate the discussion page to show the new reply
    revalidatePath(`/discussions/${values.discussionId}`);
}

const voteSchema = z.object({
    discussionId: z.string(),
    userId: z.string(),
    voteType: z.enum(['upvote', 'downvote']),
});

export async function handleVoteAction(values: z.infer<typeof voteSchema>) {
    const validation = voteSchema.safeParse(values);
    if (!validation.success) {
        throw new Error('Invalid input.');
    }

    await updateDiscussionVote(values.discussionId, values.userId, values.voteType);

    revalidatePath('/discussions');
}


const commentSchema = z.object({
  postId: z.string(),
  text: z.string().min(1, "Comment cannot be empty."),
  authorId: z.string(),
});

export async function addCommentAction(values: z.infer<typeof commentSchema>) {
  const author = await getUser(values.authorId);
  if (!author) {
    throw new Error("User not found.");
  }

  const validation = commentSchema.safeParse(values);
  if (!validation.success) {
    throw new Error('Invalid input.');
  }

  await addCommentToPost({
    postId: values.postId,
    text: values.text,
    author: author,
    authorId: values.authorId,
  });

  // Revalidate the post page to show the new comment
  revalidatePath(`/posts/${values.postId}`);
}

const deletePostSchema = z.object({
    postId: z.string(),
    authorId: z.string(),
});

export async function deletePostAction(values: z.infer<typeof deletePostSchema>) {
    const validation = deletePostSchema.safeParse(values);
    if (!validation.success) {
        throw new Error("Invalid input.");
    }
    
    await deletePost(values.postId, values.authorId);

    revalidatePath('/posts');
    revalidatePath('/');
    redirect('/posts');
}


const likePostSchema = z.object({
  postId: z.string(),
  userId: z.string(),
});

export async function handlePostLikeAction(values: z.infer<typeof likePostSchema>) {
    const validation = likePostSchema.safeParse(values);
    if (!validation.success) {
        throw new Error("Invalid input.");
    }
    
    await updatePostLike(values.postId, values.userId);

    // Revalidate relevant pages
    revalidatePath('/posts');
    revalidatePath(`/posts/${values.postId}`);
}

const teacherApplicationSchema = z.object({
  school: z.string().min(3, "School name must be at least 3 characters."),
  yearsOfExperience: z.coerce.number().min(0, "Years of experience cannot be negative."),
  userId: z.string(),
});

export async function submitTeacherApplicationAction(values: z.infer<typeof teacherApplicationSchema>) {
    const user = await getUser(values.userId);
    if (!user) {
        throw new Error("User not found.");
    }

    const validation = teacherApplicationSchema.safeParse(values);
    if (!validation.success) {
        const errorMessages = validation.error.issues.map(issue => issue.message).join(', ');
        throw new Error(`Invalid input: ${errorMessages}`);
    }

    await createTeacherApplication({
        ...validation.data,
        userName: user.name,
        userEmail: user.email,
        status: 'pending',
    });

    revalidatePath(`/profile/${values.userId}`);
    redirect(`/profile/${values.userId}`);
}

const purchaseItemSchema = z.object({
    userId: z.string(),
    itemId: z.string(),
    itemPrice: z.number(),
});

export async function purchaseShopItemAction(values: z.infer<typeof purchaseItemSchema>) {
    const validation = purchaseItemSchema.safeParse(values);
    if (!validation.success) {
        throw new Error('Invalid input for purchase.');
    }

    try {
        await purchaseItemFromDb(values.userId, values.itemId, values.itemPrice);
        revalidatePath('/shop');
        revalidatePath(`/profile/${values.userId}`);
    } catch (error: any) {
        // The service function throws specific errors, so we can re-throw them
        throw new Error(error.message);
    }
}

const reportSchema = z.object({
  contentType: z.enum(['post', 'discussion', 'comment', 'reply']),
  contentId: z.string(),
  contentCreatorId: z.string(),
  reportedById: z.string(),
});

export async function createReportAction(values: z.infer<typeof reportSchema>) {
  const validation = reportSchema.safeParse(values);
  if (!validation.success) {
    throw new Error('Invalid report input.');
  }

  // Prevent users from reporting their own content
  if (values.contentCreatorId === values.reportedById) {
    throw new Error("You cannot report your own content.");
  }
  
  await createReport(validation.data);
  
  return { success: true };
}

const motivationSchema = z.object({
  text: z.string().min(10, "Motivation must be at least 10 characters long.").max(280, "Motivation cannot exceed 280 characters."),
});

export async function submitMotivationAction(values: z.infer<typeof motivationSchema>) {
  const validation = motivationSchema.safeParse(values);
  if (!validation.success) {
    throw new Error('Invalid input.');
  }

  await createMotivation(values.text);
  
  revalidatePath('/motivation');
  revalidatePath('/');
}
