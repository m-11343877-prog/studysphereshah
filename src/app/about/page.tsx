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
                    src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAAEDCAMAAABQ/CumAAABklBMVEX///8AAAD4+lTVFhHz8/MAFFILUxXQ0NDc3NwjIyOlpaX//1fTAAB/f39lZWXi4uLq6urCwsKQkJBJSUlBQUEAAD75+fnfYmDDw8O6urqamprs7OzY2NiXl5fx8fGenp4ARgAASwCqqqoAAElSUlJtbW02NjYAQQBbW1tjY2OxsbERERFQUFB3d3csLCwbGxuIiIgADlDS1EcAAE07OzsAAEYxMTH/9lHh40ympzi0tj3HyUPV10h/gCv44N/q7E/qn55kZSJ2dyjZOziyszzxwsHnkZD0z89ZWh6enzXTxkfus7LM18333dzXJCCMjS91k3jrpKPcVFJegmHvuLfgamhCSXGjtqU2NxIYGAhHRxjEuESvpEAAABAAAB43M0H1506glj1WXH4AACfje3qTl6vbSUdBb0aIoIozO2h/g5u3xbiprLw1aDorLA4YDyBXThxOS1hnXiKNgzp9dDcfGjRfWDI/OC0pHwInHhJIRlVIQSUpJTohIgsaERo4MCMAKgAiLWAhXyhlaoidoLIQEAU8U/cTAAAgAElFTkSuQmCC" 
                    alt="Sekolah Sains Sultan Haji Ahmad Shah Logo" 
                    width={150} 
                    height={150} 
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
