// src/app/awards/page.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { allAwards } from "@/lib/awards";

export default function AwardsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight text-primary mb-4">
          StudySphere Awards
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Recognizing the amazing contributions of our community members. Here are all the awards you can earn!
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {allAwards.map((award) => (
          <Card key={award.id} className="text-center">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                <award.icon className="h-8 w-8" />
              </div>
              <CardTitle className="font-headline">{award.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{award.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
