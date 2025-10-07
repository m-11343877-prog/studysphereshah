// src/components/new-discussion-form.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { createDiscussionAction } from "@/app/actions";
import { useTranslation } from "@/hooks/use-translation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const discussionSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  category: z.string().min(1, "Please select a category."),
  message: z.string().min(10, "Message must be at least 10 characters."),
});

type NewDiscussionFormProps = {
  onDiscussionCreated: () => void;
};

export default function NewDiscussionForm({ onDiscussionCreated }: NewDiscussionFormProps) {
  const { t } = useTranslation();
  const { user, isLoggedIn } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof discussionSchema>>({
    resolver: zodResolver(discussionSchema),
    defaultValues: {
      title: "",
      category: "",
      message: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof discussionSchema>) => {
    if (!isLoggedIn || !user) {
      toast({ title: "Please log in to start a discussion.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const newDiscussionId = await createDiscussionAction({
        ...values,
        authorId: user.id,
      });

      toast({
        title: "Discussion Started!",
        description: "Your new discussion has been posted.",
      });
      form.reset();
      onDiscussionCreated(); // Notify parent to close accordion and refetch
    } catch (error: any) {
      toast({
        title: "Failed to Start Discussion",
        description: error.message || "There was an error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('new_discussion.discussion_title_label')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('new_discussion.discussion_title_placeholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('new_discussion.category_label')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('new_discussion.category_placeholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="spm-prep">{t('discussions.category_spm_prep')}</SelectItem>
                      <SelectItem value="resource-sharing">{t('discussions.category_resource_sharing')}</SelectItem>
                      <SelectItem value="activities-events">{t('discussions.category_activities_events')}</SelectItem>
                      <SelectItem value="general">{t('discussions.category_general')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('new_discussion.message_label')}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t('new_discussion.message_placeholder')}
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('new_discussion.start_button')}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
