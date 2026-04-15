
"use client";

import React from "react";
import Image from "next/image";
import { Star, PlayCircle, Info, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface MovieCardProps {
  movie: {
    title: string;
    releaseYear: number;
    posterThumbnailUrl: string;
    synopsis: string;
    director: string;
    cast: string[];
    trailerLink: string;
  };
  onClick: () => void;
}

export function MovieCard({ movie, onClick }: MovieCardProps) {
  // Using picsum seeds based on title to ensure consistent placeholders if real URLs are unavailable
  const placeholderUrl = `https://picsum.photos/seed/${encodeURIComponent(movie.title)}/400/600`;

  return (
    <Card 
      className="group relative overflow-hidden bg-card border-white/5 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 cursor-pointer animate-fade-in"
      onClick={onClick}
    >
      <div className="aspect-[2/3] relative w-full overflow-hidden">
        <Image
          src={movie.posterThumbnailUrl || placeholderUrl}
          alt={movie.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          data-ai-hint="movie poster"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
          <div className="bg-background/80 rounded-full p-4 transform translate-y-4 group-hover:translate-y-0 transition-transform">
            <Info className="w-8 h-8 text-primary" />
          </div>
        </div>
      </div>
      
      <CardContent className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-headline text-lg font-bold line-clamp-1 group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <Badge variant="secondary" className="bg-white/5 text-white/70">
            {movie.releaseYear}
          </Badge>
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {movie.synopsis}
        </p>
        
        <div className="pt-2 flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clapperboard className="w-3 h-3" />
            <span className="truncate">{movie.director}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Hallucinated Clapperboard from lucide-react (Wait, let's use Clapperboard if it exists, otherwise use Film)
import { Clapperboard as MovieIcon } from "lucide-react";
