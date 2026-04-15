
"use client";

import React from "react";
import Image from "next/image";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Play, 
  User, 
  Calendar, 
  ExternalLink, 
  Clapperboard,
  Users,
  Film
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Movie {
  title: string;
  releaseYear: number;
  posterThumbnailUrl: string;
  synopsis: string;
  cast: string[];
  director: string;
  trailerLink: string;
}

interface MovieDetailDialogProps {
  movie: Movie | null;
  isOpen: boolean;
  onClose: () => void;
}

export function MovieDetailDialog({ movie, isOpen, onClose }: MovieDetailDialogProps) {
  if (!movie) return null;

  const placeholderUrl = `https://picsum.photos/seed/${encodeURIComponent(movie.title)}/600/900`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-background border-white/10">
        <div className="flex flex-col md:flex-row h-full max-h-[90vh]">
          {/* Poster Section */}
          <div className="w-full md:w-2/5 relative aspect-[2/3] md:aspect-auto">
            <Image
              src={movie.posterThumbnailUrl || placeholderUrl}
              alt={movie.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background md:hidden" />
          </div>

          {/* Info Section */}
          <div className="w-full md:w-3/5 p-6 md:p-8 flex flex-col h-full bg-card/30">
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-primary text-primary-foreground">{movie.releaseYear}</Badge>
                    <div className="flex items-center gap-1 text-muted-foreground text-sm">
                      <Calendar className="w-4 h-4" />
                      Released
                    </div>
                  </div>
                  <DialogTitle className="text-3xl md:text-4xl font-headline font-black mb-2">
                    {movie.title}
                  </DialogTitle>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Film className="w-4 h-4" /> Synopsis
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      {movie.synopsis}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Clapperboard className="w-4 h-4" /> Director
                      </h4>
                      <p className="text-sm font-medium">{movie.director}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Users className="w-4 h-4" /> Top Cast
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {movie.cast.map((actor, idx) => (
                          <span key={idx} className="text-xs text-muted-foreground">
                            {actor}{idx < movie.cast.length - 1 ? "," : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      className="flex-1 gap-2 h-12 text-base font-semibold"
                      onClick={() => window.open(movie.trailerLink, "_blank")}
                    >
                      <Play className="w-5 h-5 fill-current" /> Watch Trailer
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 gap-2 h-12 text-base border-white/10 hover:bg-white/5"
                      onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(movie.title + " streaming")}`, "_blank")}
                    >
                      <ExternalLink className="w-5 h-5" /> Where to Watch
                    </Button>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
