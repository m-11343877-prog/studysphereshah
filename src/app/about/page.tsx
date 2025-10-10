// src/app/about/page.tsx
"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";
import { Instagram, BrainCircuit, Database, Wind } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const creators = [
  {
    name: "ADAM SALIHIN",
    role: "Web Developer",
    instagram: "https://www.instagram.com/nurrds_?igsh=czB2YnQ1NDN3ZG9o",
  },
  {
    name: "IDLAN HARIEZ",
    role: "Web Developer and Tester",
    instagram: "https://www.instagram.com/idhrz.__?igsh=YjhqdjFpZzNyNXhj",
  },
  {
    name: "AQILAH AYUNI",
    role: "Web Developer and Creativity",
    instagram: "https://www.instagram.com/qlhfzyn?igsh=MXZ2NXJwenJmcXQ3dw==",
  },
  {
    name: "SYAZWINA BALQIS",
    role: "Creativity and Tester",
    instagram: "https://www.instagram.com/syzwnablqis?igsh=MWc4Z3lweTl4ZTlpYw==",
  },
];

const techStack = [
    { name: "Next.js", icon: <Wind /> },
    { name: "Firebase", icon: <Database /> },
]

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-primary mb-4">
            {t('about.title')}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            {t('about.description')}
          </p>
        </div>
      </section>

      {/* Our Mission Section */}
      <section className="py-16">
        <div className="container mx-auto text-center">
          <div>
            <h2 className="text-3xl font-bold font-headline mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              At StudySphere, our mission is to create a collaborative and accessible learning ecosystem for educators and students across Malaysia. We believe in the power of shared knowledge to elevate education, foster innovation in teaching, and empower the next generation of learners. By providing a platform for connection and resource sharing, we aim to build a stronger, more united educational community.
            </p>
          </div>
        </div>
      </section>

      {/* School Section */}
      <section className="py-16 bg-muted/20">
        <div className="container mx-auto text-center">
            <div className="flex flex-col items-center gap-4 animate-fade-in-up">
                <Image
                  src="data:image/png;base64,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Д... (truncated for readability)"
                  alt="Sekolah Sains Sultan Haji Ahmad Shah Logo"
                  width={200}
                  height={200}
                  unoptimized
                  className="transition-transform duration-500 hover:scale-110"
                />
                <h3 className="text-2xl font-semibold font-headline text-foreground">
                    Sekolah Sains Sultan Haji Ahmad Shah
                </h3>
                <p className="text-muted-foreground mt-2">An aspiring project by the students of SHAH Pekan</p>
            </div>
        </div>
      </section>
      
      {/* Meet the Creators Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold font-headline text-center mb-12">{t('about.creators_title')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {creators.map((creator) => (
              <Card key={creator.name} className="bg-card rounded-2xl shadow-md overflow-hidden text-center group">
                <CardHeader className="p-6">
                    <h3 className="font-headline text-xl font-semibold">{creator.name}</h3>
                    <p className="text-sm font-medium text-primary">{creator.role}</p>
                </CardHeader>
                <CardContent className="px-6 pb-6 text-center">
                    <div className="flex justify-center gap-4">
                        <Link href={creator.instagram} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="icon" className="rounded-full">
                                <Instagram className="h-5 w-5" />
                            </Button>
                        </Link>
                    </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
       <section className="py-16">
        <div className="container mx-auto text-center">
            <h2 className="text-3xl font-bold font-headline mb-4">Powered By</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-10">
                StudySphere is built with modern, powerful technologies to provide a seamless and intelligent user experience.
            </p>
            <div className="flex flex-wrap justify-center gap-8">
                {techStack.map(tech => (
                    <div key={tech.name} className="flex flex-col items-center gap-3">
                        <div className="bg-muted/60 rounded-full p-4 text-primary">
                            {tech.icon}
                        </div>
                        <span className="font-semibold">{tech.name}</span>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Join Us CTA */}
      <section className="py-20 bg-gradient-to-br from-primary to-secondary text-primary-foreground">
          <div className="container mx-auto text-center">
              <h2 className="text-3xl font-bold mb-4">Join Our Growing Community</h2>
              <p className="max-w-xl mx-auto mb-8">
                Become part of a network of passionate educators and learners. Share your insights, discover new methods, and grow together.
              </p>
              <Button size="lg" variant="secondary" asChild>
                  <Link href="/login">Get Started</Link>
              </Button>
          </div>
      </section>
    </div>
  );
}
