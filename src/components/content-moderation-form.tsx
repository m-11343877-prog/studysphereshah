
// src/components/content-moderation-form.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, AlertTriangle, FileImage } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from 'next/image';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  moderateContent,
  type ModerateContentOutput,
} from "@/ai/flows/content-moderation-flow";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { submitPost } from "@/app/actions";
import { useTranslation } from "@/hooks/use-translation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent } from "@/components/ui/card";

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  subject: z.string().min(1, "Please select a subject."),
  gradeLevel: z.string().min(1, "Please select a grade level."),
  type: z.enum(["method", "knowledge"]),
  content: z.string().min(50, "Content must be at least 50 characters."),
  image: z.instanceof(File).optional(),
});

type ContentModerationFormProps = {
  onPostCreated?: () => void;
};

export default function ContentModerationForm({ onPostCreated }: ContentModerationFormProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const [moderationResult, setModerationResult] =
    useState<ModerateContentOutput | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const { toast } = useToast();
  
  const contentImageInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      subject: "",
      gradeLevel: "",
      type: "knowledge",
      content: "",
    },
  });

  const imageFile = form.watch("image");

  useEffect(() => {
    if (imageFile) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImageBase64(reader.result as string);
        };
        reader.readAsDataURL(imageFile);
    } else {
        setImageBase64(null);
    }
  }, [imageFile]);


  const handleCheckContent = async () => {
    const content = form.getValues("content");
    if (content.length < 50) {
      form.setError("content", {
        message: "Content must be at least 50 characters to check.",
      });
      return;
    }
    setIsChecking(true);
    setModerationResult(null);
    try {
      const result = await moderateContent({ content });
      setModerationResult(result);
    } catch (error) {
      console.error("Moderation failed:", error);
      toast({
        title: t('share_form.toast.check_error.title'),
        description: t('share_form.toast.check_error.description'),
        variant: "destructive",
      });
    } finally {
      setIsChecking(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
        toast({ title: "You must be logged in to post.", variant: "destructive" });
        return;
    }
    
    setIsSubmitting(true);
    try {
      const postData = { ...values, authorId: user.id, image: imageBase64 || undefined };
      const { newPostId } = await submitPost(postData);

      toast({
        title: t('share_form.toast.success.title'),
        description: t('share_form.toast.success.description'),
      });
      form.reset();
      setImageBase64(null);
      setModerationResult(null);
      if (onPostCreated) {
        onPostCreated();
      }
    } catch (error) {
       toast({
        title: t('share_form.toast.submit_error.title'),
        description: t('share_form.toast.submit_error.description'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleContentImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (readEvent) => {
        const dataUrl = readEvent.target?.result as string;
        const markdownImage = `![Uploaded Image](${dataUrl})`;
        const textarea = contentTextareaRef.current;
        if (textarea) {
            const currentContent = form.getValues('content');
            const cursorPos = textarea.selectionStart;
            const newContent = `${currentContent.slice(0, cursorPos)}\n${markdownImage}\n${currentContent.slice(cursorPos)}`;
            form.setValue('content', newContent, { shouldValidate: true });
        }
    };
    reader.readAsDataURL(file);
    // Reset file input value to allow uploading the same file again
    e.target.value = '';
  };


  return (
    <Card>
      <CardContent className="p-6">
        {!user ? (
          <div className="text-center">
            <p>Please log in to share your contributions.</p>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('share_form.title_label')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('share_form.title_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('share_form.subject_label')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('share_form.subject_placeholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="mathematics">{t('share_form.subjects.mathematics')}</SelectItem>
                          <SelectItem value="science">{t('share_form.subjects.science')}</SelectItem>
                          <SelectItem value="history">{t('share_form.subjects.history')}</SelectItem>
                          <SelectItem value="language">{t('share_form.subjects.language')}</SelectItem>
                          <SelectItem value="other">{t('share_form.subjects.other')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gradeLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('share_form.grade_label')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('share_form.grade_placeholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="year1">Year 1</SelectItem>
                          <SelectItem value="year2">Year 2</SelectItem>
                          <SelectItem value="year3">Year 3</SelectItem>
                          <SelectItem value="year4">Year 4</SelectItem>
                          <SelectItem value="year5">Year 5</SelectItem>
                          <SelectItem value="year6">Year 6</SelectItem>
                          <SelectItem value="form1">{t('share_form.grades.form1')}</SelectItem>
                          <SelectItem value="form2">{t('share_form.grades.form2')}</SelectItem>
                          <SelectItem value="form3">{t('share_form.grades.form3')}</SelectItem>
                          <SelectItem value="form4">{t('share_form.grades.form4')}</SelectItem>
                          <SelectItem value="form5">{t('share_form.grades.form5')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('share_form.type_label')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('share_form.type_placeholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="knowledge">{t('share_form.types.knowledge')}</SelectItem>
                          <SelectItem value="method">{t('share_form.types.method')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

                <FormField
                    control={form.control}
                    name="image"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem>
                            <FormLabel>Cover Image (Optional)</FormLabel>
                            <FormControl>
                                <Input 
                                    type="file" 
                                    accept="image/png, image/jpeg, image/gif"
                                    onChange={(e) => onChange(e.target.files ? e.target.files[0] : null)}
                                    {...rest}
                                />
                            </FormControl>
                            <FormDescription>
                                Add an optional cover image for your post. This appears at the top.
                            </FormDescription>
                            <FormMessage />
                            {imageBase64 && (
                                <div className="mt-4 relative w-full h-48 rounded-lg overflow-hidden border">
                                    <Image src={imageBase64} alt="Image preview" layout="fill" objectFit="cover" />
                                </div>
                            )}
                        </FormItem>
                    )}
                />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                        <FormLabel>{t('share_form.content_label')}</FormLabel>
                        <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => contentImageInputRef.current?.click()}
                        >
                            <FileImage className="mr-2 h-4 w-4" />
                            Add Image
                        </Button>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder={t('share_form.content_placeholder')}
                        className="min-h-[200px]"
                        {...field}
                        ref={contentTextareaRef}
                      />
                    </FormControl>
                     <FormDescription>
                        Use Markdown for formatting. Links: `[text](url)`.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <input 
                type="file" 
                ref={contentImageInputRef} 
                className="hidden" 
                accept="image/png, image/jpeg, image/gif" 
                onChange={handleContentImageUpload}
              />


              {moderationResult && (
                <Alert variant={moderationResult.isSensitive || moderationResult.isIncorrect ? "destructive" : "default"}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>
                    {moderationResult.isSensitive || moderationResult.isIncorrect ? t('share_form.moderation.issues_title') : t('share_form.moderation.looks_good_title')}
                  </AlertTitle>
                  <AlertDescription>
                    {moderationResult.isSensitive && <p><strong>{t('share_form.moderation.sensitive_label')}:</strong> {moderationResult.sensitiveReason}</p>}
                    {moderationResult.isIncorrect && <p><strong>{t('share_form.moderation.inaccuracy_label')}:</strong> {moderationResult.incorrectReason}</p>}
                    {!moderationResult.isSensitive && !moderationResult.isIncorrect && <p>{t('share_form.moderation.looks_good_description')}</p>}
                    {(moderationResult.isSensitive || moderationResult.isIncorrect) && <p className="mt-2 text-xs">{t('share_form.moderation.review_feedback')}</p>}
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  type="button"
                  onClick={handleCheckContent}
                  disabled={isChecking}
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  {isChecking ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  {t('share_form.check_content_button')}
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('share_form.submit_post_button')}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}
