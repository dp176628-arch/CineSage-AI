"use client";

import React from "react";
import Image from "next/image";
import { Info, Clapperboard, Star, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MovieCardProps {
  movie: {
    title: string;
    releaseYear: number;
    posterThumbnailUrl: string;
    synopsis: string;
    director: string;
    cast?: string[];
  };
  onClick: () => void;
}

export function MovieCard({ movie, onClick }: MovieCardProps) {
  const placeholderUrl = `https://picsum.photos/seed/${encodeURIComponent(movie.title)}/400/600`;

  return (
    <Card 
      className="group relative overflow-hidden bg-card/40 border-white/5 hover:border-primary/50 transition-all duration-500 hover:shadow-[0_20px_50px_-20px_rgba(139,92,246,0.3)] cursor-pointer animate-fade-in flex flex-col h-full rounded-2xl"
      onClick={onClick}
    >
      <div className="aspect-[2/3] relative w-full overflow-hidden shrink-0">
        <Image
          src={movie.posterThumbnailUrl || placeholderUrl}
          alt={movie.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          data-ai-hint="movie poster"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80" />
        
        {/* Rating/Badge Overlays */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
           <Badge variant="secondary" className="bg-black/60 backdrop-blur-md text-white border-white/10 text-[10px] py-0.5 px-2 font-black tracking-wider uppercase">
            {movie.releaseYear}
          </Badge>
        </div>

        {/* Hover Action */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 backdrop-blur-[4px] bg-primary/10">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-500">
            <Info className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>
      
      <CardContent className="p-5 space-y-3 flex-1 flex flex-col relative z-10">
        <h3 className="font-headline text-lg font-black leading-tight line-clamp-2 group-hover:text-primary transition-colors tracking-tight">
          {movie.title}
        </h3>
        
        <p className="text-sm text-muted-foreground/70 line-clamp-3 leading-relaxed mb-auto font-medium">
          {movie.synopsis}
        </p>
        
        <div className="pt-4 flex items-center justify-between border-t border-white/5 mt-2">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
            <Clapperboard className="w-3.5 h-3.5 text-primary" />
            <span className="truncate max-w-[120px]">{movie.director}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
