"use client";

import React, { useState } from "react";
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
  Film,
  Bookmark,
  CheckCircle2,
  Loader2,
  Share2,
  Plus
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFirestore, useUser } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { useToast } from "@/hooks/use-toast";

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
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { firestore } = useFirestore() as any;
  const { user } = useUser();
  const { toast } = useToast();

  if (!movie) return null;

  const placeholderUrl = `https://picsum.photos/seed/${encodeURIComponent(movie.title)}/600/900`;

  const handleSaveToWatchlist = () => {
    if (!user) {
      toast({
        title: "Sign In Required",
        description: "Authenticate to save this movie to your collection.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    const movieId = movie.title.replace(/\s+/g, '-').toLowerCase() + '-' + movie.releaseYear;
    const docRef = doc(firestore, 'users', user.uid, 'savedRecommendations', movieId);

    setDoc(docRef, {
      ...movie,
      savedAt: serverTimestamp(),
    }, { merge: true })
      .then(() => {
        setIsSaved(true);
        toast({
          title: "Success",
          description: `${movie.title} added to your watchlist.`,
        });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'write',
          requestResourceData: movie,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const handleShare = async () => {
    const shareData = {
      title: `CineSage AI: ${movie.title}`,
      text: `Check out this movie recommendation from CineSage AI: ${movie.title} (${movie.releaseYear}). ${movie.synopsis}`,
      url: window.location.origin,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        toast({
          title: "Link Copied",
          description: "Movie details copied to clipboard.",
        });
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        onClose();
        setIsSaved(false);
      }
    }}>
      <DialogContent className="max-w-5xl p-0 overflow-hidden bg-background border-white/10 rounded-[32px] shadow-2xl">
        <div className="flex flex-col md:flex-row h-full max-h-[90vh]">
          {/* Poster */}
          <div className="w-full md:w-[45%] relative aspect-[2/3] md:aspect-auto">
            <Image
              src={movie.posterThumbnailUrl || placeholderUrl}
              alt={movie.title}
              fill
              className="object-cover"
              data-ai-hint="movie poster"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-background/20" />
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-4 left-4 bg-black/20 backdrop-blur-md rounded-full text-white border border-white/10"
              onClick={handleShare}
            >
              <Share2 className="w-5 h-5" />
            </Button>
          </div>

          {/* Info */}
          <div className="w-full md:w-[55%] p-8 md:p-12 flex flex-col h-full bg-card/20 backdrop-blur-xl">
            <ScrollArea className="flex-1 pr-6 -mr-6">
              <div className="space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-primary text-white font-black px-3 py-1 rounded-lg tracking-wider">{movie.releaseYear}</Badge>
                    <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-black uppercase tracking-widest">
                      <Calendar className="w-3.5 h-3.5 text-primary" />
                      Original Release
                    </div>
                  </div>
                  <DialogTitle className="text-4xl md:text-5xl font-headline font-black tracking-tighter leading-none">
                    {movie.title}
                  </DialogTitle>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <h4 className="text-xs font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                      <Film className="w-4 h-4" /> The Story
                    </h4>
                    <p className="text-muted-foreground text-lg leading-relaxed font-medium italic opacity-90">
                      "{movie.synopsis}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t border-white/5">
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                        <Clapperboard className="w-3.5 h-3.5" /> Directed By
                      </h4>
                      <p className="text-base font-bold tracking-tight">{movie.director}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                        <Users className="w-3.5 h-3.5" /> Starring
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {movie.cast.map((actor, idx) => (
                          <Badge key={idx} variant="outline" className="text-[10px] border-white/10 font-bold bg-white/5">
                            {actor}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-10 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      className="flex-1 gap-2 h-14 text-base font-black rounded-2xl shadow-xl shadow-primary/20"
                      onClick={() => window.open(movie.trailerLink, "_blank")}
                    >
                      <Play className="w-5 h-5 fill-current" /> Watch Trailer
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="flex-1 gap-2 h-14 text-base font-bold rounded-2xl border border-white/5 hover:bg-white/10"
                      onClick={handleSaveToWatchlist}
                      disabled={isSaving || isSaved}
                    >
                      {isSaving ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : isSaved ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <Plus className="w-5 h-5" />
                      )}
                      {isSaved ? "In Watchlist" : "Add to List"}
                    </Button>
                  </div>
                  <Button 
                    variant="ghost" 
                    className="w-full gap-2 h-12 text-sm font-bold border border-white/5 hover:bg-white/5 rounded-2xl opacity-60"
                    onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(movie.title + " " + movie.releaseYear + " streaming")}`, "_blank")}
                  >
                    <ExternalLink className="w-4 h-4" /> Where to Stream
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
