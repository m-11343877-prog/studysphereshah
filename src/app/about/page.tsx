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

const asciiArt = `
                                                                                                                                                                                            
                                                                                                                                                                                            
                                                                                                                                                                                            
                                                                                                                                                                                            
                                                                                                                                                                                            
                                                                                                                                                                                            
                                                                                                                                                                                            
           @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@          
          @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@          
          @@@                                                                                                                                                                   @@          
          @@@                 #@                                                                                                                                                @@          
          @@@            *             %@  @@@         %@         %@        @@            @@:@      +@                                   @%             @@         +.           @@          
          @@@   @@   @@@@@@. @@@@    @= @     =   *@=-  @     :@   @    @@  @@ @@     @@  @  @ @@@@  @     *            +    @@          @           -@ @   @  #@@@@@+      @   @@          
          @@@     @@-:    =@@  @@  @@@@ @ @@@@@   :@*@@ @ %@@: @@%=@     @@ @@ =@@      @ @@+@ .. @@*@*@@@@@        @@@@@      @@.@@ @@@ @#@@@@@@  *@@@ @ @@@:.=    .@@=@@@@@   @@          
          @@@ *@  @@@@@@@@@@@@@@:  =@@  @@@#@@@   @@@@= @@@@@@@@@  @   @@ : :@@@@@  .@  @ +@@@@@@@@@@@@@#@@+     @  @@*#@   @@ @@%+* @@% @@@@%%@    @%@@@   @@@@@@@@@@@@@%%@#   @@          
          @@@  #@@                                                     @@@@=         +@@+                        -@@+        @@@ @ @                      @@@                   @@          
          @@@                                                                                                                                                                   @@          
          @@@   @@@ @@@ @ @@ @@  @   *@  @ @.  @@%  @  @ @  @ @@=   @@ #@ @ @  @@@@ @  @  @  @= @  @    @ @    @  @  - @ @@  @  @@%   @@= @ =+ *@  @ @.  @@% @@@ @ @@ @@  @ @   @@          
          @@@   @@@ @%: @@@ @  @@@  .@@==@@@@  @@@ @@@ @ @@@@ @@@  #@@#@@ @ @   @- @@@ @@@@  @@@@ @@@   @ @   @@@ @@@@@@@@@ @@@ @ @@  @@@ @@@@ @@#=@@@@  @@@=@%: @@@ *@@#@@@@*  @@          
          @@@   @@@ @@@ @ @@:@@. @@@@. @#@ @=  @@@#@ @%@ @  @ @@@  =@@  @@@ @@@ @-+@ @@@ =@  @@ @.@ @@@@@ @  @@ @@@ -@-%@ @@@ @ @@@   @@@ @ @@@. @#@ @-  @   @@@ @ @@@  @#@ @.  @@          
          @@@                                                                                                                                                                   @@          
          @@@                                           -=-  =  +  :  -  =    @@=   @*   -  #:. #  . *    #  *  -     @ +  # #    =-                                            @@          
          @@@                                           @@@@@@@ @@@@ @@@ @@@@@. @  @@ @ @@@ @@@-@ @@*@    @@@@ @@@ @@@  @@@@ @ %@@@@@                                           @@          
          @@@                                           @@ +@-@:@ *@@@%@-@ @@=@@@  @@@@@@+@+@ @-@@@:+@@@  @@@@@@*@@@@ @@@@@@ @@@+%@ @                                           @@          
          @@@                                                                                                                                                                   @@          
          @@@                                                                                                                                                                   @@          
          @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@          
          @@@     @@@@@...@@@                                                                                                                                  #@@...@@@@@:     @@          
          @@@ @@*%@@@@@.  @@@-@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@-@@@.. @@@@@@-@@*#@@          
          @@@ @@+%@@@@@...@@@:@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@*:        .=%@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@:@@@...@@@@@@:@@+*@@          
          @@@     @@@@@...@@@                                                         @@@@@@@@@@@@-                                                            =@@...@@@@@      @@          
          @@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@       %      @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...@@@@@@@@@@@@@          
          @@@     @@@@@...@@+                                                   @          @@@         @@                                                       @@...@@@@@      @@          
          @@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@           @@.@%          @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...@@@@@@@@@@@@@          
          @@@     @@@@@...@@*                                               @            %@...@.           :                                                    @@...@@@@@      @@          
          @@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@    *        @..@.:@    @   *    @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...@@@@@@@@@@@@@          
          @@@     @@@@@...@@@                                            .      @: @@@@ @%..@..@@ @@%+ @@     @                                                =@@...@@@@@      @@          
          @@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@      +@     @@...@...@#    *@       @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...@@@@@@@@@@@@@          
          @@@     @@@@@...@@@                                           @        @@.   @@=.@@@.#@-   @@:       ==                                              #@@...#@@@@      @@          
          @@@ #%.+@@@@@...@@@ +%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%*@          @@@    . @@@      @@+         @@*%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%# @@@...*@@@@@ %%.*@@          
          @@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@           @@@@    @@@    @@@-          @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@...=@@@@@@@@@@@@          
          @@@     @@@@@...@@@                                          @            :@%@@   @   @@@@            -.                                             #@@...-@@@@      @@          
          @@@@@@@@@@@@@...@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@              @@.@@@@@@+.@#             @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@....@@@@@@@@@@@@          
          @@@     @@@@%...@@@                                          @                @@@@...@#               @                                              @@@....@@@@-     @@          
          @@@     @@@@#...@@@                                          @@        -@@@@@@....@@...@@@@@@:        @                                              @@@....@@@@@     @@          
          @@@     @@@@+...@@@                                           @       @@#....@@@*@@ @@@%....@@@      @-                                              @@@....@@@@@     @@          
          @@@     @@@@-...@@@                                           :@     *@@@@@@=    @@@    %@@@@@@     @@                                               @@@....@@@@@     @@          
          @@@     @@@@:...@@@                           %                =@   @@=.=                  ...#@@  =@               %                                @@@....@@@@@     @@          
          @@@     @@@@....@@@                           %@%%              #@ @@@@#@@@@@-  @*:@@  =@@@@@@@@@:@@            .%@@%                                @@@....@@@@@     @@          
          @@@     @@@@....@@@                    #@@    %%#%%%%+            @@   @@.....#=@...@+:....:@@   @           %%%%%#%#     @                          @@@....@@@@@     @@          
          @@@     @@@@....@@@              @@     @@@@. %%#####%%%#           @@    @@@@@@@@@@@@@@@@@    @%         %@%%#####%#  +@@@      :                   @@@....@@@@@     @@          
          @@@     @@@@....@@@              @@@@-  @@@@  %%########%%%%          @@@                  :@@-       *%%%%########%# @@@@@    @@@                   @@@....@@@@@     @@          
          @@@     @@@@....@@@              %@%@@  @@@@  %%###########%%%%.         @@@@#        =@@@@        %@%%############%# @@@@@  @@@@+                   @@@....@@@@@     @@          
          @@@     @@@@....@@@              %@%@@  @@@@  %%###############%%%#           #@@@@@@@:        -%%%%###############%# @@@@@  @@%@-                   @@@....@@@@@     @@          
          @@@     @@@@....@@@              @@%@@  @@@@  %%##################%%%%                      %@%%%##################%# @@@@@  @@%@:                   @@@....@@@@@     @@          
          @@@     @@@@....@@@              @@%@@  @@@@  %%#####################%%@%.               %@%%######################%# @@@@@  @@%@.                   @@@....@@@@@     @@          
          @@@     @@@@....@@@              @@#@@  @@@@  %%########################%%%%#        #%%%%#########################%# @@@@@  @@%@                    @@@....@@@@@     @@          
          @@@     @@@@....@@@              @@#@@  @@@@  %%############%%%%%%##########%%@% .%@%%#########%%%%%%%%############%# @@@@@  @@%@                    @@@... @@@@@     @@          
          @@@     @@@@....@@@              @@#@@  @@@@  %%########%%%%      %%%%#####%%%%%%%%%%%%#####%%%#      #%%%#########%# @@@@@  @@%@                    @@@... @@@@@    .@@          
          @@@     @@@@....@@@              @@#@@  @@@@  #%######%%%    +%%*    %%%#%%#          #%%#%%%    %%%%    %%%#######%# @@@@@  @%%@                    @@@... @@@@@    .@@          
          @@@     @@@@ ...@@@              @@#@@ .@@@@  #%######%   %%%%##%%%%   %%#  -%%%%%%%%*  *%%   %%%%##%%%%   %#######%# @@@@@  @%%@                    @@@....@@@@@    .@@          
          @@@     @@@@ ...@@@              @@#@@ .@@@@  #%#####%= +%%########%%% #%  %%########%%  %# %%%########%%% :%######%# %@@@@  @%%@                    @@@....@@@@@    .@@          
          @@@     @@@@ ...@@@              @@#@@ :@@@@  #%#####%  %%###########%  = %%########%%@@ .  @@%%#########%  %######%# %@@@@  @%%@                    @@@....@@@@@    .@@          
          @@@     @@@@ ...@@@              @@#@@ -@@@@  #%#####%  %%########%%%%    #%%%%###%%#          %%%######%%  %######%# %@@@@  @%%@                    @@@....%@@@@    .@@          
          @@@     @@@@ ...@@@              @@#@@ =@@@@  #%#####%+ :%%#####%%=    #+     %%%%*  *@@ #% %@   %%####%%- *%######%# #@@@@  @%%@                    @@@....*@@@@    .@@          
          @@@     @@@@ ...@@@              @@#@@ =@@@@  #%######%.  %%%%%%%  %= :%%  %@%  %% *@@#  %%:  @@  %%%%%%  .%#######%# #@@@@  @%%@                    @@@....-@@@@    :@@          
          @@@     @@@@....@@@              @@#@@ +@@@@  #%#######%%     #%     %%#%%#   %   .%   -%%#%%      #     %%########%# #@@@%  @%%@                    @@@.....@@@%    :@@          
          @@@     @@@@....@@@              @@#@@ *@@@@  %%#########%%%+    %%%%%####%%%        %%%#####%%%%    #%%%##########%% *@@@# .@%%@                    @@@.....@@@%    :@@          
          @@@     @@@%....@@@              @@#@@ #@@@@  +%%%%#########%%%# %%#########%%@#   @%%#########%% #%%%###########%%%#  @@@* .@%%@                    @@@.....@@@%    :@@          
          @@@     @@@+....@@@              @@#@@ @@@@@@     #%%%########%%  %%#########%%  %  %%%######%%+  %##########%%%#    %@@@@@ :@%@@                    @@@.....@@@%    :@@          
          @@@     @@@-....@@@              @@#@@  #@@@@@@@@    #%%%######%#  %%%%%#%%%%=  %%%   =%%@%%%   *%%#######%%%#   :@@@@@@@@   @%@@                    @@@.....@@@%    :@@          
          @@@     @@@.....@@@              @@@%@@#    @@@@@@@@    .%%%%###%%    .#%#    +%%##%%*        %%%#####%%%#    *@@@@@@@     @@@@@@                    @@@.....@@@%    :@@          
          @@@     @@@..:..@@@               @@@@@@@@@    @@@@@@@@=    #%%%##%%%+     #%%%######%%%%@%%%%%####%%%#   .@@@@@@@@    =@@@@@@@@=                    @@@.....@@@%    -@@          
          @@@     @@@..:..@@@                  :@@@@@@@@.    @@@@@@@@    #%%%%#%%%%%%%###################%%%#.   +@@@@@@@     @@@@@@@@@                        @@@.....@@@%    -@@          
          @@@     @@@..:..@@@                      @@@@@@@@%    @@@@@@@@:    #%%%#####################%%%#    @@@@@@@@     @@@@@@@@                            @@@.....@@@%    -@@          
          @@@     @@@.....@@@                          @@@@@@@@    =@@@@@@@@    #%%%##############%%%#.   =@@@@@@@.    +@@@@@@@@                               @@@.....@@@%    -@@          
          @@@     @@@.....@@@                             @@@@@@@@.    @@@@@@@@    =%%%%#######%%%#    @@@@@@@@     @@@@@@@@.                                  @@@.... @@@%    -@@          
          @@@     @@@.....@@@                                 @@@@@@@@    @@@@@@@@#    #%%%%%%%:   =@@@@@@@+     @@@@@@@@                                      @@@.... @@@%    -@@          
          @@@     @@@.....@@@                                    @@@@@@@@     @@@@@@@@    ##    @@@@@@@@     :@@@@@@@:                                         @@@.... @@@%    -@@          
          @@@     @@@.....@@@                                        @@@@@@@.    @@@@@@@@-  :@@@@@@@@     @@@@@@@@                                             @@@.... @@@%    =@@          
          @@@     @@@ ....@@@:                                          @@@@@@@#    *@@@@@@@@@@@@.     @@@@@@@:                                                @@@.... @@@%    =@@          
          @@@     @@@ ....@@@@                                              @@@@@@@     @@@@@@     #@@@@@@@                                                   @@@@.... @@@%    =@@          
          @@@     @@@ ....@@@@@                                                @@@@@@@          @@@@@@@.                                                     @@@@@.... @@@%    =@@          
          @@@     @@@ ....@@@@@@@                                                  @@@@@@*   @@@@@@@                                                       @@@@@@@.... @@@%    =@@          
          @@@     @@@ ....@@@@@@@@@@                                                  %@@@@@@@@@                                                       *@@@@@@@@@@.....@@@#    =@@          
          @@@     @@@ .....@@@@@@@@@@@@@@@=                                               @@@                                                    @@@@@@@@@@@@@@@@....:.@@@#    +@@          
          @@@     @@@ .......@@@@@@@@@@@@@@@@@@@@=                                                                                        @@@@@@@@@@@@@@@@@@@@@......:.*@@#    +@@          
          @@@     @@@ ....... .@@@@@@@@@@@@@@@@@@@@@@@@%                                                                            @@@@@@@@@@@@@@@@@@@@@@@@@. ....... @@@#    +@@          
          @@@     @@@ .........  .#@@@@@@@@@@@@@@@@@@@@@@@@@@@#                                                              @@@@@@@@@@@@@@@@@@@@@@@@@@@@:. .......... @@@%    +@@          
          @@@     @@@..............      .@@@@@@@@@@@@@@@@@@@@@@@@@@@                                                 %@@@@@@@@@@@@@@@@@@@@@@@@@@..     ...............@@@#    +@@          
          @@@     @@@@.....................     ..%@@@@@@@@@@@@@@@@@@@@@@@@@                                   -@@@@@@@@@@@@@@@@@@@@@@@@@...     .....................@@@@#    *@@@@@@@@@   
          @@@     @@@@@ ...........................      ..@@@@@@@@@@@@@@@@@@@@@@@@                      @@@@@@@@@@@@@@@@@@@@@@@+..     ............................ @@@@@#    *@@@@@@@@@@  
   @@@@@@@@@@     @@@@@@. .................................     ..-@@@@@@@@@@@@@@@@@@@@@@        .#@@@@@@@@@@@@@@@@@@@@@#..     .................................. .@@@@@@#    *@       @@  
   @@      =@     @@@@@@@@.  .......................................     ..#@@@@@@@@@@@@@@@@    -@@@@@@@@@@@@@@@...     ......................................   .@@@@@@@@#    #@-      @@  
   @@      @@     @@@@@@@@@@@%..    ........................................     ..%@@@@@@@#     @@@@@@@..     .........................................    ..@@@@@@@@@@@@@    #@-      @@  
   @@      @@    .@@@@@@@@@@@@@@@@@@*.    ....:.....................................      @@     @     ..........................................    ..@@@@@@@@@@@@@@@@@@@+    #@=      @@  
   @@      @@          @@@@@@@@@@@@@@@@@@@@.    ..........................................@@     @.........................................    ..@@@@@@@@@@@@@@@@@@@@          #@=      @@  
   @@      @@                @@@@@@@@@@@@@@@@@@@@-.    ...................................@@     @..................................    ..%@@@@@@@@@@@@@@@@@@@%                #@=      @@  
   @@      @@                      @@@@@@@@@@@@@@@@@@@@@.    .............................@#     @............................    .-@@@@@@@@@@@@@@@@@@@@:                      #@+      @@  
   @@      @@                            @@@@@@@@@@@@@@@@@@@@@:.    ......................@*     @.....................    ..%@@@@@@@@@@@@@@@@@@@@+                            #@+      @@  
   @@      @@                                  +@@@@@@@@@@@@@@@@@@@@@..    ...............@=     @...............    .*@@@@@@@@@@@@@@@@@@@@@                                   #@*      @@  
   @@      @@                                        #@@@@@@@@@@@@@@@@@@@@@:.    .........@:     @........    ..@@@@@@@@@@@@@@@@@@@@@@                                         .@*      @@  
   @@      @@                                              :@@@@@@@@@@@@@@@@@@@@@@..      @.     @.    ..#@@@@@@@@@@@@@@@@@@@@@@                                              =@@@      @@  
   @@      @@                                                    .@@@@@@@@@@@@@@@@@@@@@@:.@      @.@@@@@@@@@@@@@@@@@@@@@@@                                              :@@@@@@         @@  
   @@       @@@@@@@=                                                    @@@@@@@@@@@@@@@@@@@      @@@@@@@@@@@@@@@@@@@                                              :@@@@@@%              @@  
   @@             @@@@@@@*                                                    %@@@@@@@@@@@@      @@@@@@@@@@@@:                                               @@@@@@@                    @@  
   @@                   %@@@@@@@                                               @@@@@@@@@@@@      @@@@@@@@@@@@                                          @@@@@@@                          @@  
   @@           .@@@           @@@@@@@.                                        @@@@@@@@@@@@      @@@@@@@@@@@@                                    #@@@@@@                                @@  
   @@           @@@  @@@             @@@@@@@#                                  @@@@@@@@@@@@      @@@@@@@@@@@@                               @@@@@@=             @@.                     @@  
   @@           @@   @@        @@+         +@@@@@@@                            @@@@@@@@@@@@      @@@@@@@@@@@@                         @@@@@@@                   @@@                     @@  
   @@          @@@  @@@       @@@@@               @@@@@@@                      @@@@@@@@@@@@      @@@@@@@@@@@@                   @@@@@@@             @@@@@@@@@@   @@                     @@  
   @@         =@@   @@        @@@@@   @@@@@  *          @@@@@@@@               @@@@@@@@@@@@      @@@@@@@@@@@@             @@@@@@@              @@@  @@@     +@@  @@@                    @@  
   @@        =@@@  @@+       @@. @@  @@@@@  .@@@               @@@@@@@         @@@@@@@@@@@@      @@@@@@@@@@@@       @@@@@@@             @@@     @@@  @@@     @@@  @@#                   @@  
   @@@@*          @@@@@@@    @@  @= @@  @@  @@@     @@@              @@@@@@@*       +@@@@@@      @@@@@@       @@@@@@@=            @@@@   @@@     @@   @@     *@@  @@@              =@@@@@@  
     @@@@@@@@+         @@@@ @@@  @@@@  @@  .@@     @@@                     %@@@@@@%       @      +       @@@@@@#             @@@@@@#@@@  *@@     @@@  @@@   @@@%   @@         @@@@@@@@      
            @@@@@@@         @@  %@@@  @@@  @@@     @@:                           :@@@@@@@          @@@@@@@                    @@     @@   @@@     @@   @@@@@@@          @@@@@@@@            
                 @@@@@@@@:           @@@   @@     @@@                   %@@             @@@@@@@@@@@@                          =@@@@@@@@@@ -@@    @@@   @+         %@@@@@@@                  
                        @@@@@@@            @@@@@ @@@                   @@@@@                                                   @@%     @@- .@@@@@@=          @@@@@@@                        
                             @@@@@@@@         @@@@%                   @@  @@    @@@@                   @@@                      @@   @@@@              @@@@@@@@                             
                                   @@@@@@@@                         @@@   @@   .@@@@    *@@@@  @@@@     @@%                     @@@@@@+          @@@@@@@@                                   
                                         @@@@@@@%                  @@@@@@@@@   @@ @@   @@@@@   @@@@@    @@@                                +@@@@@@@                                         
                                               @@@@@@@@          @@@+     @@  @@@ @@  @@ +@@   @@  @@*   @@%                         -@@@@@@@@                                              
                                                     @@@@@@@-             @@  @@. @@+@@  @@    @@   @@@  =@@ @@@@@#             @@@@@@@@                                                    
                                                          @@@@@@@@+          @@@  @@@@  @@.    @@@@@@@@@. @@@@@           @@@@@@@@                                                          
                                                                 @@@@@@@          =@@  @@@     @@     #@@            @@@@@@@                                                                
                                                                      @@@@@@@@          @     @@@              @@@@@@@@                                                                     
                                                                             @@@@@@@                     @@@@@@@                                                                            
                                                                                  @@@@@@@@         +@@@@@@@                                                                                 
                                                                                        @@@@@@@@@@@@@@                                                                                      
                                                                                              @@
`;

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="bg-background relative overflow-hidden">
      <pre className="absolute inset-0 z-0 font-mono text-xs text-muted-foreground/10 leading-tight select-none overflow-hidden">
        {asciiArt}
      </pre>
      <div className="relative z-10">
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
                    src="data:image/png;base64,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"
                    alt="Sekolah Sains Sultan Haji Ahmad Shah Logo"
                    width={200}
                    height={200}
                    unoptimized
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
    </div>
  );
}
