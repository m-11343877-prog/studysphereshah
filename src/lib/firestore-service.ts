// src/lib/firestore-service.ts
'use server';

import { db } from './firebase';
import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  writeBatch,
  increment,
  arrayUnion,
  arrayRemove,
  deleteDoc,
  runTransaction,
} from 'firebase/firestore';
import type { Post, User, Discussion, DiscussionMessage, Comment, TeacherApplication, Report, Motivation } from './types';
import { notFound } from 'next/navigation';
import { calculateLevel } from './level-system';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';


// Helper to convert Firestore Timestamps to serializable ISO strings
const formatTimestamps = (obj: any): any => {
    if (!obj) return obj;

    if (Array.isArray(obj)) {
        return obj.map(item => formatTimestamps(item));
    }

    if (typeof obj === 'object') {
        const newObj: { [key: string]: any } = {};
        for (const key in obj) {
            if (obj[key] instanceof Timestamp) {
                newObj[key] = obj[key].toDate().toISOString();
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                newObj[key] = formatTimestamps(obj[key]);
            } else {
                newObj[key] = obj[key];
            }
        }
        return newObj;
    }

    return obj;
}


// User Functions
export async function createUser(user: User): Promise<void> {
  const userData = {
    ...user,
    createdAt: serverTimestamp(),
  };
  const userRef = doc(db, 'users', user.id);
  setDoc(userRef, userData).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'create',
          requestResourceData: userData,
      } satisfies SecurityRuleContext);
      errorEmitter.emit('permission-error', permissionError);
  });
}

export async function getUser(uid: string): Promise<User | null> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const userData = { id: docSnap.id, ...docSnap.data() } as User;
    return formatTimestamps(userData);
  }
  return null;
}

export async function getUsers(): Promise<User[]> {
    const usersCol = collection(db, 'users');
    const q = query(usersCol, orderBy('points', 'desc'));
    const snapshot = await getDocs(q);
    const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    return formatTimestamps(users);
}

export async function updateUser(uid: string, data: Partial<User>): Promise<void> {
  const userRef = doc(db, 'users', uid);
  updateDoc(userRef, data).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: data,
      } satisfies SecurityRuleContext);
      errorEmitter.emit('permission-error', permissionError);
  });
}

// Post Functions
export async function getPosts(count?: number): Promise<Post[]> {
  const postsCol = collection(db, 'posts');
  const q = count 
    ? query(postsCol, orderBy('createdAt', 'desc'), limit(count))
    : query(postsCol, orderBy('createdAt', 'desc'));
  
  const snapshot = await getDocs(q);
  const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
  return formatTimestamps(posts);
}

export async function getPost(id: string): Promise<Post | null> {
  const docRef = doc(db, 'posts', id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    notFound();
  }
  const post = { id: docSnap.id, ...docSnap.data() } as Post;
  
  // Also fetch comments (if they are a subcollection)
  const commentsCol = collection(db, 'posts', id, 'comments');
  const commentsSnapshot = await getDocs(query(commentsCol, orderBy('createdAt', 'desc')));
  post.comments = commentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));

  return formatTimestamps(post);
}

export async function createPost(post: Omit<Post, 'id' | 'createdAt' | 'comments' | 'likesCount' | 'likers'>): Promise<string> {
  const userRef = doc(db, 'users', post.authorId);
  const postRef = doc(collection(db, 'posts'));

  runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error("Author not found");
    }
    const authorData = userSnap.data() as User;
    
    // 1. Create the new post document
    const newPostData = {
      ...post,
      createdAt: serverTimestamp(),
      likesCount: 0,
      likers: [],
    };
    transaction.set(postRef, newPostData);
    
    // 2. Award EXP and Points to the author for creating a post
    const oldLevel = authorData.level || 1;
    const newExp = (authorData.exp || 0) + 100;
    const newLevel = calculateLevel(newExp);
    
    const updates: { [key: string]: any } = {
      exp: increment(100),
      points: increment(10),
      level: newLevel,
      contributions: increment(1),
    };

    if (newLevel > oldLevel) {
      updates.studyBucks = increment(newLevel * 5);
    }
    
    transaction.update(userRef, updates);
  }).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
          path: postRef.path,
          operation: 'create',
          requestResourceData: post,
      } satisfies SecurityRuleContext);
      errorEmitter.emit('permission-error', permissionError);
  });
  
  return postRef.id;
}


export async function addCommentToPost(data: { postId: string, text: string, author: User, authorId: string }): Promise<void> {
    const postRef = doc(db, 'posts', data.postId);
    const userRef = doc(db, 'users', data.authorId);
    const commentRef = doc(collection(postRef, 'comments'));
    
    runTransaction(db, async (transaction) => {
        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) {
            throw new Error("Author not found");
        }
        const authorData = userSnap.data() as User;

        // 1. Add new comment to the comments subcollection
        const newCommentData = {
            author: data.author,
            authorId: data.authorId,
            text: data.text,
            createdAt: serverTimestamp(),
        };
        transaction.set(commentRef, newCommentData);

        // 2. Award EXP and Points to the user for commenting
        const oldLevel = authorData.level || 1;
        const newExp = (authorData.exp || 0) + 20;
        const newLevel = calculateLevel(newExp);
        
        const updates: { [key: string]: any } = {
            exp: increment(20),
            points: increment(2),
            level: newLevel,
            commentsCount: increment(1),
        };

        if (newLevel > oldLevel) {
            updates.studyBucks = increment(newLevel * 5);
        }

        transaction.update(userRef, updates);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: commentRef.path,
            operation: 'create',
            requestResourceData: { text: data.text, authorId: data.authorId },
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    });
}

export async function deletePost(postId: string, userId: string): Promise<void> {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);

    if (!postSnap.exists() || postSnap.data().authorId !== userId) {
        throw new Error("Post not found or user not authorized to delete.");
    }

    const batch = writeBatch(db);

    // 1. Delete the post document
    batch.delete(postRef);

    // 2. Decrement user exp and points
    const userRef = doc(db, 'users', userId);
    batch.update(userRef, {
        exp: increment(-100),
        points: increment(-10),
        contributions: increment(-1),
    });
    
    batch.commit().catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: postRef.path,
            operation: 'delete',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    });
}

export async function updatePostLike(postId: string, userId: string): Promise<void> {
    const postRef = doc(db, 'posts', postId);
    
    runTransaction(db, async (transaction) => {
        const postSnap = await transaction.get(postRef);
        if (!postSnap.exists()) {
            throw new Error("Post not found");
        }

        const postData = postSnap.data();
        const postAuthorRef = doc(db, 'users', postData.authorId);
        const postAuthorSnap = await transaction.get(postAuthorRef);
        if (!postAuthorSnap.exists()) {
            throw new Error("Post author not found");
        }
        const postAuthorData = postAuthorSnap.data() as User;
        
        const likers = postData.likers || [];
        const userHasLiked = likers.includes(userId);

        if (userHasLiked) {
            // User is unliking the post
            transaction.update(postRef, { 
                likers: arrayRemove(userId),
                likesCount: increment(-1)
            });
            // Deduct EXP and points from post author
            const authorUpdates: { [key: string]: any } = { 
                exp: increment(-20), 
                points: increment(-2) 
            };
            transaction.update(postAuthorRef, authorUpdates);

        } else {
            // User is liking the post
            transaction.update(postRef, {
                likers: arrayUnion(userId),
                likesCount: increment(1)
            });
            // Award EXP and points to post author
            const oldLevel = postAuthorData.level || 1;
            const newExp = (postAuthorData.exp || 0) + 20;
            const newLevel = calculateLevel(newExp);
            
            const updates: { [key: string]: any } = {
                exp: increment(20),
                points: increment(2),
                level: newLevel
            };
            
            if (newLevel > oldLevel) {
              updates.studyBucks = increment(newLevel * 5);
            }

            transaction.update(postAuthorRef, updates);
        }
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: postRef.path,
            operation: 'update',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    });
}


// Discussion Functions
export async function getDiscussions(): Promise<Discussion[]> {
    const discussionsCol = collection(db, 'discussions');
    const q = query(discussionsCol, orderBy('lastActivity', 'desc'));
    const snapshot = await getDocs(q);
    const discussions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Discussion));
    return formatTimestamps(discussions);
}

export async function getDiscussion(id: string): Promise<Discussion | null> {
    const docRef = doc(db, 'discussions', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
        notFound();
    }
    const discussion = { id: docSnap.id, ...docSnap.data() } as Discussion;

    const messagesCol = collection(db, 'discussions', id, 'messages');
    const messagesSnapshot = await getDocs(query(messagesCol, orderBy('createdAt', 'asc')));
    discussion.messages = messagesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DiscussionMessage));

    return formatTimestamps(discussion);
}

export async function createDiscussion(data: { title: string; category: string; message: string; author: User; }): Promise<string> {
    const discussionRef = doc(collection(db, 'discussions'));
    
    runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', data.author.id);
        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) {
            throw new Error("Author not found");
        }
        const authorData = userSnap.data() as User;
        
        // 1. Create the main discussion document
        transaction.set(discussionRef, {
            title: data.title,
            category: data.category,
            author: data.author,
            createdAt: serverTimestamp(),
            lastActivity: serverTimestamp(),
            messageCount: 1,
            votes: 0,
            upvoters: [],
            downvoters: [],
        });

        // 2. Create the first message in the messages subcollection
        const messageRef = doc(collection(discussionRef, 'messages'));
        transaction.set(messageRef, {
            author: data.author,
            text: data.message,
            createdAt: serverTimestamp(),
        });
        
        // 3. Award EXP and Points to the user
        const oldLevel = authorData.level || 1;
        const newExp = (authorData.exp || 0) + 100;
        const newLevel = calculateLevel(newExp);
        
        const updates: { [key: string]: any } = {
            exp: increment(100),
            points: increment(10),
            level: newLevel,
        };

        if (newLevel > oldLevel) {
            updates.studyBucks = increment(newLevel * 5);
        }
        
        transaction.update(userRef, updates);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: discussionRef.path,
            operation: 'create',
            requestResourceData: data,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    });
    
    return discussionRef.id;
}

export async function addReplyToDiscussion(data: { discussionId: string; text: string; author: User; }): Promise<void> {
    const discussionRef = doc(db, 'discussions', data.discussionId);
    const userRef = doc(db, 'users', data.author.id);
    
    runTransaction(db, async (transaction) => {
        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) {
            throw new Error("Author not found");
        }
        const authorData = userSnap.data() as User;

        // 1. Add new message to the messages subcollection
        const messageRef = doc(collection(discussionRef, 'messages'));
        transaction.set(messageRef, {
            author: data.author,
            text: data.text,
            createdAt: serverTimestamp(),
        });

        // 2. Update the parent discussion document
        transaction.update(discussionRef, {
            messageCount: increment(1),
            lastActivity: serverTimestamp(),
        });
        
        // 3. Award EXP and Points to the user for replying
        const oldLevel = authorData.level || 1;
        const newExp = (authorData.exp || 0) + 20;
        const newLevel = calculateLevel(newExp);
        
        const updates: { [key: string]: any } = {
            exp: increment(20),
            points: increment(2),
            level: newLevel,
            commentsCount: increment(1),
        };

        if (newLevel > oldLevel) {
            updates.studyBucks = increment(newLevel * 5);
        }
        
        transaction.update(userRef, updates);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: discussionRef.path,
            operation: 'update',
            requestResourceData: { messageCount: 'increment', lastActivity: 'serverTimestamp' },
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    });
}


export async function updateDiscussionVote(discussionId: string, userId: string, voteType: 'upvote' | 'downvote') {
    const discussionRef = doc(db, 'discussions', discussionId);
    
    runTransaction(db, async (transaction) => {
        const discussionSnap = await transaction.get(discussionRef);
        if (!discussionSnap.exists()) {
            throw new Error("Discussion not found");
        }
        
        const discussionData = discussionSnap.data();
        const authorRef = doc(db, 'users', discussionData.author.id);
        const authorSnap = await transaction.get(authorRef);
        if (!authorSnap.exists()) {
            throw new Error("Author not found");
        }
        const authorData = authorSnap.data() as User;
        
        const voterRef = doc(db, 'users', userId);
        const voterSnap = await transaction.get(voterRef);
        if(!voterSnap.exists()) {
            throw new Error("Voter not found");
        }
        const voterData = voterSnap.data() as User;

        const upvoters = discussionData.upvoters || [];
        const downvoters = discussionData.downvoters || [];
        const userHasUpvoted = upvoters.includes(userId);
        const userHasDownvoted = downvoters.includes(userId);
        let voteChange = 0;
        
        // Award voter 10 EXP for the action
        const voterOldLevel = voterData.level || 1;
        const voterNewExp = (voterData.exp || 0) + 10;
        const voterNewLevel = calculateLevel(voterNewExp);

        const voterUpdates: { [key: string]: any } = {
            exp: increment(10),
            points: increment(10),
            level: voterNewLevel,
        };

        if (voterNewLevel > voterOldLevel) {
            voterUpdates.studyBucks = increment(voterNewLevel * 5);
        }
        transaction.update(voterRef, voterUpdates);


        if (voteType === 'upvote') {
            if (userHasUpvoted) { // User is removing their upvote
                transaction.update(discussionRef, { upvoters: arrayRemove(userId) });
                voteChange = -1;
                // Deduct EXP from author
                const authorUpdates: { [key: string]: any } = { exp: increment(-10), points: increment(-1) };
                transaction.update(authorRef, authorUpdates);
            } else { // User is adding an upvote
                transaction.update(discussionRef, { upvoters: arrayUnion(userId) });
                voteChange = 1;
                // Award EXP to author
                const authorOldLevel = authorData.level || 1;
                const authorNewExp = (authorData.exp || 0) + 10;
                const authorNewLevel = calculateLevel(authorNewExp);
                const authorUpdates: { [key: string]: any } = { exp: increment(10), points: increment(1), level: authorNewLevel };
                if (authorNewLevel > authorOldLevel) {
                    authorUpdates.studyBucks = increment(authorNewLevel * 5);
                }
                transaction.update(authorRef, authorUpdates);

                if (userHasDownvoted) { // User is changing from downvote to upvote
                    transaction.update(discussionRef, { downvoters: arrayRemove(userId) });
                    voteChange = 2; 
                }
            }
        } else if (voteType === 'downvote') {
            if (userHasDownvoted) { // User is removing their downvote
                transaction.update(discussionRef, { downvoters: arrayRemove(userId) });
                voteChange = 1;
            } else { // User is adding a downvote
                transaction.update(discussionRef, { downvoters: arrayUnion(userId) });
                voteChange = -1;
                if (userHasUpvoted) { // User is changing from upvote to downvote
                    transaction.update(discussionRef, { upvoters: arrayRemove(userId) });
                    voteChange = -2;
                    // Deduct EXP from author, no points deduction for downvote change
                    const authorUpdates: { [key: string]: any } = { exp: increment(-10), points: increment(-1) };
                    transaction.update(authorRef, authorUpdates);
                }
            }
        }

        if (voteChange !== 0) {
            transaction.update(discussionRef, { votes: increment(voteChange) });
        }
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: discussionRef.path,
            operation: 'update',
            requestResourceData: { voteType },
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
    });
}


// Teacher Application Functions
export async function createTeacherApplication(application: Omit<TeacherApplication, 'id' | 'createdAt'>): Promise<string> {
    const applicationsCol = collection(db, 'applications');
    const newApplicationData = {
        ...application,
        createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(applicationsCol, newApplicationData).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: collection(db, 'applications').path,
            operation: 'create',
            requestResourceData: newApplicationData
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
        throw serverError; // rethrow to let the caller know it failed
    });
    return docRef.id;
}


// Shop Functions
export async function purchaseItem(userId: string, itemId: string, itemPrice: number): Promise<void> {
    const userRef = doc(db, 'users', userId);
    
    runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User not found.");
        }

        const userData = userDoc.data();
        const currentStudyBucks = userData.studyBucks || 0;

        if (currentStudyBucks < itemPrice) {
            throw new Error("Not enough StudyBucks to purchase this item.");
        }
        
        const inventory = userData.inventory || [];
        if (inventory.includes(itemId)) {
            throw new Error("You already own this item.");
        }

        transaction.update(userRef, {
            studyBucks: increment(-itemPrice),
            inventory: arrayUnion(itemId)
        });
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'update',
            requestResourceData: { studyBucks: `decrement by ${itemPrice}`, inventory: `add ${itemId}` }
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
        // Re-throw the specific error message to be displayed to the user
        throw serverError;
    });
}

// Report Functions
export async function createReport(data: Omit<Report, 'id' | 'reportedAt' | 'status'>): Promise<string> {
    const reportsCol = collection(db, 'reports');
    const newReportData = {
        ...data,
        reportedAt: serverTimestamp(),
        status: 'pending',
    };
    const docRef = await addDoc(reportsCol, newReportData).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: reportsCol.path,
            operation: 'create',
            requestResourceData: newReportData
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    return docRef.id;
}

// Motivation Functions
export async function createMotivation(text: string): Promise<string> {
    const motivationsCol = collection(db, 'motivations');
    const newMotivationData = {
        text,
        createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(motivationsCol, newMotivationData).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: motivationsCol.path,
            operation: 'create',
            requestResourceData: newMotivationData
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    return docRef.id;
}

export async function getMotivations(): Promise<Motivation[]> {
    const motivationsCol = collection(db, 'motivations');
    const q = query(motivationsCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const motivations = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Motivation));
    return formatTimestamps(motivations);
}
