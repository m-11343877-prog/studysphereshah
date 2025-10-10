// src/app/profile/[id]/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PostCard from "@/components/post-card";
import { Separator } from "@/components/ui/separator";
import { Loader2, FileText, Gem, Award, Shield, UserX, Trash2, CircleDollarSign } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { useAuth } from "@/contexts/auth-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { getPosts, getUser, updateUser as updateFirestoreUser } from "@/lib/firestore-service";
import type { Post, User } from "@/lib/types";
import { notFound, useParams } from "next/navigation";
import { useSettings } from "@/contexts/settings-context";
import { cn } from "@/lib/utils";
import { format } from 'date-fns';
import { useToast } from "@/hooks/use-toast";
import { shopItems } from "@/lib/shop-items";
import { Progress } from "@/components/ui/progress";
import { getLevelProgress } from "@/lib/level-system";

// SVG Icons
const CameraIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const EditIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const InfoIcon = () => (
  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const StarIcon = () => (
  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const UsersIcon = () => (
  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
  </svg>
);

const defaultBanners = [
  'https://images.unsplash.com/photo-1579546929662-711aa81148cf?w=1200&h=300&fit=crop',
  'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=1200&h=300&fit=crop',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=300&fit=crop',
  'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=1200&h=300&fit=crop',
  'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=1200&h=300&fit=crop',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=300&fit=crop'
];

export default function ProfilePage() {
  const { user: currentUser, loading: authLoading, updateUser: updateAuthContextUser } = useAuth();
  const { theme } = useSettings();
  const params = useParams();
  const userId = params.id as string;
  const { toast } = useToast();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isAwardsOpen, setIsAwardsOpen] = useState(false);
  const [showBannerPicker, setShowBannerPicker] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state for editing
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editAboutMe, setEditAboutMe] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  
  // Dummy awards data for now
  const awardsMap: { [key: string]: { name: string, description: string } } = {
    'top_contributor_s1_2024': {
      name: 'Top Contributor (S1 2024)',
      description: 'Awarded for being the #1 contributor in the first semester of 2024.'
    }
  };


  useEffect(() => {
    if (!userId) return;

    const fetchProfileData = async () => {
      setPageLoading(true);
      try {
        const fetchedUser = await getUser(userId);
        if (!fetchedUser) {
          notFound();
          return;
        }
        setProfileUser(fetchedUser);

        if (currentUser && currentUser.id === fetchedUser.id) {
          setEditDisplayName(fetchedUser.displayName);
          setEditAboutMe(fetchedUser.aboutMe || "");
          setEditAvatarUrl(fetchedUser.avatarUrl);
        }

        const allPosts = await getPosts();
        const userContributions = allPosts.filter(p => p.authorId === userId);
        setUserPosts(userContributions);

      } catch (error) {
        console.error("Failed to fetch profile data:", error);
        notFound();
      } finally {
        setPageLoading(false);
      }
    };
    
    fetchProfileData();
  }, [userId, currentUser]);

  const handleEditSave = async () => {
    if (!profileUser) return;
    const updatedData = {
      displayName: editDisplayName,
      aboutMe: editAboutMe,
      avatarUrl: editAvatarUrl,
    };
    await updateAuthContextUser(updatedData);
    setProfileUser(prev => prev ? {...prev, ...updatedData} : null);
    setIsEditDialogOpen(false);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
            title: "File too large",
            description: "Please upload an image smaller than 2MB.",
            variant: "destructive",
        });
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = document.createElement('img');
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 200;
            const MAX_HEIGHT = 200;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL(file.type);
            setEditAvatarUrl(dataUrl);
        };
        img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };
  
  const handleBannerChange = async (bannerUrl: string) => {
    if (profileUser) {
      await updateFirestoreUser(profileUser.id, { banner: bannerUrl });
      setProfileUser(prev => prev ? { ...prev, banner: bannerUrl } : null);
      setShowBannerPicker(false);
    }
  };

  const handleBannerUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && profileUser) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
            title: "File too large",
            description: "Please upload an image smaller than 2MB.",
            variant: "destructive",
        });
        return;
    }
      const reader = new FileReader();
      reader.onload = (e) => {
        const bannerUrl = e.target?.result as string;
        handleBannerChange(bannerUrl);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleEquipItem = async (itemId: string | null) => {
    if (!profileUser) return;
    const activeItemId = itemId === profileUser.activeProfileEffect ? null : itemId;
    await updateAuthContextUser({ activeProfileEffect: activeItemId || undefined });
    setProfileUser(prev => prev ? { ...prev, activeProfileEffect: activeItemId || undefined } : null);
    toast({
        title: activeItemId ? 'Item Equipped' : 'Item Unequipped',
        description: activeItemId ? 'Your new profile effect is now active.' : 'Your profile effect has been removed.',
    });
  };


  const triggerBannerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (pageLoading || authLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!profileUser) {
    return notFound();
  }
  
  const isOwnProfile = currentUser?.id === profileUser.id;
  const isAdminViewing = currentUser?.role === 'admin';
  const contributionsCount = profileUser.contributions;
  const bannerUrl = profileUser.banner || 'https://images.unsplash.com/photo-1579546929662-711aa81148cf?w=1200&h=300&fit=crop';
  
  const activeEffect = shopItems.find(item => item.id === profileUser.activeProfileEffect);
  const userInventoryItems = shopItems.filter(item => profileUser.inventory?.includes(item.id));
  const userAwards = (profileUser.awards || []).map(id => awardsMap[id]).filter(Boolean);

  const displayRole = profileUser.role === 'admin' ? profileUser.baseRole : profileUser.role;
  const userPoints = profileUser.points ?? 0;
  const userExp = profileUser.exp ?? 0;
  const levelProgress = getLevelProgress(userExp);
  const nextLevel = (profileUser.level ?? 1) + 1;
  const nextLevelReward = nextLevel * 5;

  return (
    <div className={cn("min-h-screen", theme === 'dark' ? 'dark' : '')}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative rounded-2xl overflow-hidden shadow-lg mb-8 group">
          <div 
            className="h-48 md:h-64 bg-cover bg-center transition-all duration-500"
            style={{ backgroundImage: `url(${bannerUrl})` }}
          />
          {isOwnProfile && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <button
                onClick={() => setShowBannerPicker(true)}
                className="bg-white/90 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-white dark:hover:bg-slate-800 transition-colors duration-200 shadow-lg"
              >
                <CameraIcon />
                <span>Change Banner</span>
              </button>
            </div>
          )}
          <div className="absolute bottom-2 right-8">
            <div className="relative group/avatar">
              <Avatar className="h-24 w-24 md:h-32 md:w-32 rounded-2xl border-4 border-card shadow-lg bg-card">
                  <AvatarImage src={profileUser.avatarUrl} alt={profileUser.displayName} />
                  <AvatarFallback>{profileUser.displayName.charAt(0)}</AvatarFallback>
                  {activeEffect && (
                      <div className="absolute inset-0 pointer-events-none">
                          <Image src={activeEffect.imageUrl} alt={activeEffect.name} layout="fill" objectFit="contain" />
                      </div>
                  )}
              </Avatar>
              {isOwnProfile && (
                <button 
                  onClick={() => setIsEditDialogOpen(true)} 
                  className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full shadow-lg hover:bg-blue-600 transition-colors duration-200 opacity-0 group-hover/avatar:opacity-100"
                >
                  <EditIcon />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-16">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-card rounded-2xl p-6 shadow-sm border">
              <div className="flex justify-between items-start mb-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <Badge variant="outline" className="text-lg font-bold border-primary text-primary">{profileUser.level}</Badge>
                        <h1 className="text-2xl font-bold text-foreground">
                            {profileUser.displayName}
                        </h1>
                         {profileUser.role === 'admin' && (
                            <Badge className="admin-badge"><Shield className="mr-1.5 h-3.5 w-3.5" />Admin</Badge>
                        )}
                        {userAwards.length > 0 && (
                            <Badge variant="default" className="bg-yellow-500 text-white gap-1.5">
                                <Award className="h-4 w-4" />
                                {userAwards[0].name}
                            </Badge>
                        )}
                        {displayRole && <Badge variant="outline" className="text-sm capitalize">{displayRole}</Badge>}
                    </div>
                  <p className="text-muted-foreground">{profileUser.name}</p>
                   <p className="text-sm text-muted-foreground mt-1">
                        Member since {profileUser.createdAt ? format(new Date(profileUser.createdAt as string), 'MMMM yyyy') : '2024'}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {isAdminViewing && !isOwnProfile && (
                        <>
                           <Button variant="destructive" size="sm"><UserX className="mr-2 h-4 w-4"/>Ban User</Button>
                           <Button variant="destructive" size="sm" variant="outline"><Trash2 className="mr-2 h-4 w-4"/>Delete User</Button>
                        </>
                    )}
                    <Button variant="outline" onClick={() => setIsAwardsOpen(true)}>
                        <Award className="mr-2 h-4 w-4" />
                        <span>Awards</span>
                    </Button>
                    {isOwnProfile && (
                        <Button variant="outline" onClick={() => setIsInventoryOpen(true)}>
                            <Gem className="mr-2 h-4 w-4" />
                            <span>My Items</span>
                        </Button>
                    )}
                    {isOwnProfile && (
                    <Button onClick={() => setIsEditDialogOpen(true)} variant="outline">
                        <EditIcon />
                        <span>Edit Profile</span>
                    </Button>
                    )}
                </div>
              </div>

              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm font-medium text-muted-foreground">
                    <span>Level {profileUser.level}</span>
                    <span>{levelProgress.currentLevelExp.toLocaleString()} / {levelProgress.expForNext.toLocaleString()} EXP</span>
                    <div className="flex items-center gap-1">
                        <span>Level {nextLevel}</span>
                        <Badge variant="secondary" className="gap-1">
                            <CircleDollarSign className="h-3 w-3 text-yellow-500" />
                            +{nextLevelReward}
                        </Badge>
                    </div>
                </div>
                <Progress value={levelProgress.progressPercentage} />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="bg-muted/50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary mb-1">
                    {(userPoints || 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Points</div>
                </div>
                <div className="bg-muted/50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                    {contributionsCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Contributions</div>
                </div>
                <div className="bg-muted/50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    {profileUser.interests?.length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Interests</div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-sm border">
              <div className="flex space-x-8 border-b">
                {[
                  { id: 'about', name: 'About Me', icon: <InfoIcon /> },
                  { id: 'contributions', name: 'My Contributions', icon: <StarIcon /> },
                  { id: 'interests', name: 'Interests', icon: <UsersIcon /> }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 pb-4 px-1 border-b-2 transition-colors duration-200 ${
                      activeTab === tab.id
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.icon}
                    <span className="font-medium">{tab.name}</span>
                  </button>
                ))}
              </div>

              <div className="pt-6">
                {activeTab === 'about' && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">About Me</h3>
                    <p className="text-foreground/80 leading-relaxed">
                      {profileUser.aboutMe || "This user hasn't written about themselves yet."}
                    </p>
                  </div>
                )}
                {activeTab === 'contributions' && (
                   <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">My Contributions ({contributionsCount})</h3>
                    {contributionsCount === 0 ? (
                      <div className="text-center py-8">
                        <StarIcon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                        <p className="text-muted-foreground">No contributions made yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {userPosts.map(post => <PostCard key={post.id} post={post} />)}
                      </div>
                    )}
                  </div>
                )}
                {activeTab === 'interests' && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Interests & Expertise</h3>
                    <div className="flex flex-wrap gap-3">
                      {(profileUser.interests || []).map((interest, index) => (
                        <Badge key={index} variant="secondary" className="text-base py-1 px-3">
                          {interest}
                        </Badge>
                      ))}
                      {isOwnProfile && (
                        <Button variant="outline" size="sm" onClick={() => setIsEditDialogOpen(true)}>+ Add Interest</Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Banner Picker Modal */}
      {showBannerPicker && isOwnProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-foreground">Choose a Banner</h3>
              <button onClick={() => setShowBannerPicker(false)} className="text-muted-foreground hover:text-foreground transition-colors duration-200">✕</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {defaultBanners.map((banner, index) => (
                <div key={index} className="aspect-video rounded-lg overflow-hidden cursor-pointer group relative" onClick={() => handleBannerChange(banner)}>
                  <img src={banner} alt={`Banner ${index + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"><span className="text-white font-medium">Select</span></div>
                </div>
              ))}
            </div>
            <div className="border-t pt-6">
              <Button onClick={triggerBannerFileInput} className="w-full">
                <CameraIcon /><span>Upload Custom Banner</span>
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleBannerUpload} accept="image/*" className="hidden" />
              <p className="text-sm text-muted-foreground text-center mt-2">Recommended size: 1200×300 pixels</p>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Dialog */}
      {isOwnProfile && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>Update your display name, about section, and profile picture.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="display-name">Display Name</Label>
                <Input id="display-name" value={editDisplayName} onChange={(e) => setEditDisplayName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="about-me">About Me</Label>
                <Textarea id="about-me" value={editAboutMe} onChange={(e) => setEditAboutMe(e.target.value)} placeholder="Tell us a little about yourself..." />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="avatar">Profile Picture</Label>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16"><AvatarImage src={editAvatarUrl} /><AvatarFallback>{editDisplayName.charAt(0)}</AvatarFallback></Avatar>
                  <Input id="avatar" type="file" onChange={handleAvatarUpload} className="max-w-xs" accept="image/*" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
              <Button onClick={handleEditSave}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Inventory Dialog */}
      {isOwnProfile && (
        <Dialog open={isInventoryOpen} onOpenChange={setIsInventoryOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>My Items</DialogTitle>
                    <DialogDescription>
                        Equip or unequip the profile effects you've purchased from the shop.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 py-4 max-h-[60vh] overflow-y-auto">
                    {userInventoryItems.length > 0 ? (
                        userInventoryItems.map(item => (
                            <Card key={item.id} className="overflow-hidden">
                                <div className="bg-muted/50 aspect-square flex items-center justify-center p-4">
                                    <Image src={item.imageUrl} alt={item.name} width={80} height={80} className="object-contain"/>
                                </div>
                                <div className="p-3 text-center">
                                    <p className="text-sm font-medium truncate mb-2">{item.name}</p>
                                    <Button 
                                        size="sm" 
                                        variant={profileUser.activeProfileEffect === item.id ? 'destructive' : 'default'}
                                        onClick={() => handleEquipItem(item.id)}
                                        className="w-full"
                                    >
                                        {profileUser.activeProfileEffect === item.id ? 'Unequip' : 'Equip'}
                                    </Button>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-10">
                            <p className="text-muted-foreground mb-4">You don't own any items yet.</p>
                            <Button asChild>
                                <Link href="/shop" onClick={() => setIsInventoryOpen(false)}>Go to Shop</Link>
                            </Button>
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      )}

      {/* Awards Dialog */}
        <Dialog open={isAwardsOpen} onOpenChange={setIsAwardsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Awards & Achievements</DialogTitle>
                    <DialogDescription>
                        A collection of all awards earned by {profileUser.displayName}.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    {userAwards.length > 0 ? (
                        <div className="space-y-4">
                            {userAwards.map((award, index) => (
                                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                                    <Award className="h-8 w-8 text-yellow-500" />
                                    <div>
                                        <h4 className="font-semibold">{award.name}</h4>
                                        <p className="text-sm text-muted-foreground">{award.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                         <div className="text-center py-10">
                            <p className="text-muted-foreground">This user hasnt won any StudySphere awards</p>
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
