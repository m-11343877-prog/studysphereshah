// src/app/discussions/page.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Loader2, Lightbulb, MessageSquare } from "lucide-react";
import DiscussionCard from "@/components/discussion-card";
import { useTranslation } from "@/hooks/use-translation";
import { getDiscussions } from "@/lib/firestore-service";
import { type Discussion } from "@/lib/types";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import NewDiscussionForm from "@/components/new-discussion-form";


type SortType = 'Latest' | 'Most Popular' | 'Trending' | 'Unanswered';

const Sidebar = () => {
    const { t } = useTranslation();
    return (
    <div className="flex flex-col gap-6">
        {/* Collective Wisdom Section */}
        <div className="bg-card rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            {t('home.tabs.wisdom')}
          </h3>
          <div className="space-y-3">
            {['Teaching Methods', 'Study Techniques', 'Digital Tools', 'Classroom Resources', 'Assessment Strategies'].map((category) => (
              <button
                key={category}
                className="w-full text-left px-3 py-2 rounded-lg bg-muted/50 hover:bg-accent/50 text-foreground transition-all duration-200"
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Share Your Idea Section */}
        <div className="bg-gradient-to-br from-primary to-secondary rounded-2xl p-6 text-primary-foreground shadow-lg">
          <div className="text-center">
            <Plus className="h-8 w-8 mx-auto mb-3" />
            <h3 className="text-lg font-semibold mb-2">Share Your Idea</h3>
            <p className="text-primary-foreground/80 text-sm mb-4">
              Contribute to the community and help fellow educators grow.
            </p>
            <Button variant="secondary" className="w-full shadow-md">
                <Link href="/posts">{t('home.share_idea_button')}</Link>
            </Button>
          </div>
        </div>
    </div>
)};

export default function DiscussionsPage() {
  const { t } = useTranslation();
  const { user, isLoggedIn } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [originalDiscussions, setOriginalDiscussions] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fetchDiscussions = useCallback(async () => {
    setLoading(true);
    try {
        const fetchedDiscussions = await getDiscussions();
        setOriginalDiscussions(fetchedDiscussions);
        setDiscussions(fetchedDiscussions);
    } catch (error) {
        console.error("Failed to fetch discussions", error);
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  useEffect(() => {
    const filtered = originalDiscussions.filter(d => 
        d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.messages && d.messages[0]?.text || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    setDiscussions(filtered);
  }, [searchTerm, originalDiscussions]);


  return (
    <div className="container mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <main className="lg:col-span-3 space-y-6">
                <div className="bg-card rounded-2xl p-6 shadow-sm border flex justify-between items-center">
                  <div className="relative flex-grow">
                    <Input
                      type="text"
                      placeholder={t('discussions.search_placeholder')}
                      className="w-full px-4 py-3 pl-12 bg-muted/50 border-border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                      <Search className="h-5 w-5" />
                    </div>
                  </div>
                   <Button onClick={() => setIsFormOpen(!isFormOpen)} className="ml-4">
                        <Plus className="mr-2 h-4 w-4" />
                        New Discussion
                    </Button>
                </div>

                <Accordion type="single" collapsible value={isFormOpen ? "item-1" : ""} onValueChange={(value) => setIsFormOpen(!!value)} className="w-full">
                  <AccordionItem value="item-1" className="border-none">
                    <AccordionContent>
                      <NewDiscussionForm onDiscussionCreated={() => {
                          fetchDiscussions();
                          setIsFormOpen(false);
                      }} />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>


                {loading ? (
                    <div className="space-y-4">
                        <div className="bg-card rounded-2xl p-6 shadow-sm border h-28 animate-pulse"></div>
                        <div className="bg-card rounded-2xl p-6 shadow-sm border h-28 animate-pulse"></div>
                        <div className="bg-card rounded-2xl p-6 shadow-sm border h-28 animate-pulse"></div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {discussions.map((discussion) => (
                            <DiscussionCard key={discussion.id} discussion={discussion} />
                        ))}
                        {discussions.length === 0 && (
                            <div className="bg-card rounded-2xl p-6 shadow-sm border text-center py-16">
                                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                                <h2 className="text-xl font-semibold mt-4">{t('discussions.no_discussions_title')}</h2>
                                <p className="text-muted-foreground mt-2">{t('discussions.no_discussions_description')}</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
            <aside className="lg:col-span-1">
                <Sidebar/>
            </aside>
        </div>
    </div>
  );
}
