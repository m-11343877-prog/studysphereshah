// src/lib/types.ts
import { Timestamp } from 'firebase/firestore';

export type Task = {
  id: 'post' | 'comment';
  description: string;
  target: number;
  current: number;
  exp: number;
  points: number;
  completed: boolean;
};

export type UserDailyTasks = {
  tasks: Task[];
  lastUpdated: string; // ISO date string
};

export type User = {
  id: string;
  name: string; // Government name
  displayName: string;
  email: string;
  avatarUrl: string;
  role: 'student' | 'teacher' | 'admin';
  baseRole?: 'student' | 'teacher'; // For admins, what was their original role?
  level: number;
  exp: number;
  points: number;
  studyBucks: number;
  school?: string;
  aboutMe?: string;
  interests?: string[];
  banner?: string;
  contributions: number;
  commentsCount: number;
  createdAt?: string | Timestamp;
  inventory?: string[]; // Array of shop item IDs
  activeProfileEffect?: string; // ID of the active shop item
  awards?: string[]; // Array of award IDs
  dailyTasks?: UserDailyTasks;
};

export type Comment = {
  id: string;
  author: User;
  authorId: string;
  createdAt: string | Timestamp;
  text: string;
};

export type Post = {
  id:string;
  title: string;
  author: User; // Store author snapshot
  authorId: string; // Store author ID for querying
  createdAt: string | Timestamp;
  content: string;
  subject: string;
  gradeLevel: string;
  type: 'method' | 'knowledge';
  comments: Comment[]; // This would likely be a sub-collection
  likesCount: number;
  likers: string[]; // Array of user IDs who liked the post
  imageUrl?: string;
  imageHint?: string;
};

export type DiscussionMessage = {
  id: string;
  author: User;
  createdAt: string | Timestamp;
  text: string;
};

export type Discussion = {
  id:string;
  title: string;
  author: User;
  createdAt: string | Timestamp;
  lastActivity: string | Timestamp;
  messageCount: number;
  votes: number;
  upvoters?: string[];
  downvoters?: string[];
  messages: DiscussionMessage[]; // This will be a subcollection
  category: string;
};

export type TeacherApplication = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  school: string;
  yearsOfExperience: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string | Timestamp;
};

export type ShopItem = {
    id: string;
    name: string;
    price: number; // Price in StudyBucks
    imageUrl: string;
};

export type Report = {
  id: string;
  contentType: 'post' | 'discussion' | 'comment' | 'reply';
  contentId: string;
  contentCreatorId: string;
  reportedById: string;
  reportedAt: string | Timestamp;
  status: 'pending' | 'reviewed';
};

export type Motivation = {
  id: string;
  text: string;
  createdAt: string | Timestamp;
};
