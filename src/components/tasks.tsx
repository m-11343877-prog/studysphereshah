// src/components/tasks.tsx
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { User, Task, UserDailyTasks } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Award, Loader2 } from 'lucide-react';
import { updateUser as updateFirestoreUser } from '@/lib/firestore-service';
import { calculateLevel } from '@/lib/level-system';
import { increment } from 'firebase/firestore';

interface TasksProps {
    user: User;
    onUpdateUser: (newUserData: Partial<User>) => void;
}

const generateRandomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getTodayDateString = () => {
    return new Date().toISOString().split('T')[0];
};

const generateNewTasks = (user: User): Task[] => {
    return [
        {
            id: 'post',
            description: `Post ${generateRandomInt(2, 5)} contributions`,
            target: generateRandomInt(2, 5),
            current: user.contributions || 0,
            exp: 150,
            points: 15,
            completed: false,
        },
        {
            id: 'comment',
            description: `Comment ${generateRandomInt(5, 10)} times`,
            target: generateRandomInt(5, 10),
            current: user.commentsCount || 0,
            exp: 75,
            points: 8,
            completed: false,
        }
    ];
};

export default function Tasks({ user, onUpdateUser }: TasksProps) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isClaiming, setIsClaiming] = useState<string | null>(null);

    useEffect(() => {
        const today = getTodayDateString();
        let userTasks = user.dailyTasks;

        if (!userTasks || userTasks.lastUpdated !== today) {
            // Generate new tasks for the day
            const newTasks = generateNewTasks(user);
            userTasks = { tasks: newTasks, lastUpdated: today };
            // Persist new tasks to Firestore
            updateFirestoreUser(user.id, { dailyTasks: userTasks });
            onUpdateUser({ dailyTasks: userTasks });
        }
        
        // Update current progress for tasks
        const updatedTasks = userTasks.tasks.map(task => {
            const currentProgress = task.id === 'post' ? user.contributions : user.commentsCount;
            return {
                ...task,
                current: currentProgress,
                completed: !task.completed && currentProgress >= task.target
            };
        });

        setTasks(updatedTasks);

    }, [user.dailyTasks, user.contributions, user.commentsCount, user.id, onUpdateUser]);

    const handleClaimReward = async (task: Task) => {
        if (!task.completed || isClaiming) return;

        setIsClaiming(task.id);

        try {
            const userRef = {
                exp: increment(task.exp),
                points: increment(task.points),
            };

            const newExp = (user.exp || 0) + task.exp;
            const newLevel = calculateLevel(newExp);
            if (newLevel > (user.level || 1)) {
                // @ts-ignore
                userRef.level = newLevel;
                // @ts-ignore
                userRef.studyBucks = increment(newLevel * 5);
            }

            // Mark task as completed in the local state first
            const updatedTasks = tasks.map(t =>
                t.id === task.id ? { ...t, completed: true } : t
            );

            // Create new daily tasks object to be saved
            const newDailyTasks: UserDailyTasks = {
                ...user.dailyTasks!,
                tasks: user.dailyTasks!.tasks.map(t =>
                    t.id === task.id ? { ...t, completed: true } : t
                ),
            };

            // Update firestore
            await updateFirestoreUser(user.id, { ...userRef, dailyTasks: newDailyTasks });

            // Optimistically update the user context
            onUpdateUser({
                exp: newExp,
                points: (user.points || 0) + task.points,
                level: newLevel > (user.level || 1) ? newLevel : user.level,
                studyBucks: newLevel > (user.level || 1) ? (user.studyBucks || 0) + (newLevel * 5) : user.studyBucks,
                dailyTasks: newDailyTasks,
            });

            setTasks(updatedTasks);

        } catch (error) {
            console.error("Failed to claim reward:", error);
        } finally {
            setIsClaiming(null);
        }
    };

    if (!tasks.length) {
        return null;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                    <Award className="h-6 w-6 text-primary" />
                    Daily Tasks
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {tasks.map(task => {
                    const progress = Math.min((task.current / task.target) * 100, 100);
                    const isTaskCompleted = task.current >= task.target;
                    const isRewardClaimed = user.dailyTasks?.tasks.find(t => t.id === task.id)?.completed || false;
                    
                    return (
                        <div key={task.id} className="bg-muted/50 rounded-lg p-4 flex items-center justify-between gap-4">
                            <div className="flex-1">
                                <p className="font-semibold">{task.description}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Progress value={progress} className="w-full h-2" />
                                    <span className="text-sm text-muted-foreground whitespace-nowrap">{task.current}/{task.target}</span>
                                </div>
                                <p className="text-xs text-primary font-medium mt-1">Reward: {task.exp} EXP & {task.points} Points</p>
                            </div>
                            <Button
                                size="sm"
                                disabled={!isTaskCompleted || isRewardClaimed || !!isClaiming}
                                onClick={() => handleClaimReward(task)}
                            >
                                {isClaiming === task.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : isRewardClaimed ? (
                                    <>
                                        <CheckCircle2 className="mr-2 h-4 w-4" />
                                        Claimed
                                    </>
                                ) : (
                                    'Claim'
                                )}
                            </Button>
                        </div>
                    )
                })}
            </CardContent>
        </Card>
    );
}