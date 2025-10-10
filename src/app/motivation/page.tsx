// src/app/motivation/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Loader2, Sparkles, Quote } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { submitMotivationAction } from "@/app/actions";
import { getMotivations } from '@/lib/firestore-service';
import type { Motivation } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

const motivationSchema = z.object({
  text: z.string().min(10, "Motivation must be at least 10 characters long.").max(280, "Motivation cannot exceed 280 characters."),
});

export default function MotivationPage() {
  const { toast } = useToast();
  const [motivations, setMotivations] = useState<Motivation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof motivationSchema>>({
    resolver: zodResolver(motivationSchema),
    defaultValues: {
      text: "",
    },
  });

  const fetchMotivations = async () => {
    setLoading(true);
    try {
        const fetchedMotivations = await getMotivations();
        setMotivations(fetchedMotivations);
    } catch (error) {
        console.error("Failed to fetch motivations", error);
        toast({ title: "Error", description: "Could not load motivations.", variant: "destructive" });
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchMotivations();
  }, []);

  const onSubmit = async (values: z.infer<typeof motivationSchema>) => {
    setIsSubmitting(true);
    try {
      await submitMotivationAction(values);
      toast({ title: "Success!", description: "Your motivation has been shared anonymously." });
      form.reset();
      // Refetch motivations to show the new one
      await fetchMotivations();
    } catch (error: any) {
      toast({ title: "Submission Failed", description: error.message || "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight text-primary mb-4 flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Wall of Motivation
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Share a word of encouragement or a piece of advice. All posts are anonymous.
        </p>
      </header>

      <div className="max-w-2xl mx-auto mb-12">
        <Card>
          <CardHeader>
            <CardTitle>Share Some Positivity</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'Keep pushing forward, you're doing great!'"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Post Anonymously
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {loading ? (
            <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : motivations.length > 0 ? (
            motivations.map((motivation) => (
              <Card key={motivation.id} className="bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <Quote className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-lg text-foreground mb-3">"{motivation.text}"</p>
                      <p className="text-sm text-muted-foreground">
                        Posted {formatDistanceToNow(new Date(motivation.createdAt as string), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        ) : (
            <div className="text-center py-16">
                <p className="text-muted-foreground">No motivations yet. Be the first to share one!</p>
            </div>
        )}
      </div>
    </div>
  );
}
