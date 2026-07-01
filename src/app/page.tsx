"use client";

import React, { useState, useMemo } from "react";
import { Sparkles, Clapperboard, Film, LogIn, LogOut, User, Bookmark, ArrowLeft, TrendingUp, Search } from "lucide-react";
import { generatePersonalizedMovieRecommendations } from "@/ai/flows/generate-personalized-movie-recommendations";
import { MovieRecommendationForm } from "@/components/movie/movie-recommendation-form";
import { MovieCard } from "@/components/movie/movie-card";
import { MovieDetailDialog } from "@/components/movie/movie-detail-dialog";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useAuth, useUser, useFirestore, useCollection } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function CineSagePage() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const auth = useAuth();
  const { user } = useUser();
  const { firestore } = useFirestore();

  // Curated trending data for a professional look
  const trendingMovies = [
    { title: "Interstellar", releaseYear: 2014, director: "Christopher Nolan", synopsis: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", posterThumbnailUrl: "https://picsum.photos/seed/interstellar/400/600", cast: ["Matthew McConaughey", "Anne Hathaway"], trailerLink: "https://www.youtube.com/watch?v=zSWdZVtXT7E" },
    { title: "Dune: Part Two", releaseYear: 2024, director: "Denis Villeneuve", synopsis: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.", posterThumbnailUrl: "https://picsum.photos/seed/dune2/400/600", cast: ["Timothée Chalamet", "Zendaya"], trailerLink: "https://www.youtube.com/watch?v=Way9Dexny3w" },
    { title: "Inception", releaseYear: 2010, director: "Christopher Nolan", synopsis: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea.", posterThumbnailUrl: "https://picsum.photos/seed/inception/400/600", cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt"], trailerLink: "https://www.youtube.com/watch?v=YoHD9XEInc0" },
    { title: "The Dark Knight", releaseYear: 2008, director: "Christopher Nolan", synopsis: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest tests.", posterThumbnailUrl: "https://picsum.photos/seed/darkknight/400/600", cast: ["Christian Bale", "Heath Ledger"], trailerLink: "https://www.youtube.com/watch?v=EXeTwQWaywY" },
    { title: "Everything Everywhere All at Once", releaseYear: 2022, director: "Daniels", synopsis: "A middle-aged Chinese immigrant is swept up into an insane adventure in the multiverse.", posterThumbnailUrl: "https://picsum.photos/seed/eeaao/400/600", cast: ["Michelle Yeoh", "Ke Huy Quan"], trailerLink: "https://www.youtube.com/watch?v=wxN1T1uxQ2g" },
  ];

  // Stable Firestore query for the user's watchlist
  const savedQuery = useMemo(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'savedRecommendations'),
      orderBy('savedAt', 'desc'),
      limit(12)
    );
  }, [firestore, user]);

  const { data: savedMovies } = useCollection(savedQuery);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      // Permission errors handled by Global Listener
    }
  };

  const handleLogout = () => signOut(auth);

  const handleFormSubmit = async (values: any) => {
    setIsLoading(true);
    try {
      const response = await generatePersonalizedMovieRecommendations({
        genres: values.genres,
        moods: values.moods,
        keywords: values.keywords ? values.keywords.split(",").map((k: string) => k.trim()) : [],
        numRecommendations: 6,
      });
      setRecommendations(response.recommendations);
      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById("discovery-results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error("Discovery failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMovieClick = (movie: any) => {
    setSelectedMovie(movie);
    setIsDetailOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 pb-20">
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Film className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-headline font-black tracking-tighter">CineSage AI</span>
            </div>
            <Separator orientation="vertical" className="h-6 bg-white/10 hidden md:block" />
            <Button variant="ghost" size="sm" className="hidden md:flex gap-2 text-muted-foreground hover:text-foreground" asChild>
              <a href="https://dharmendra-1afe1.web.app/">
                <ArrowLeft className="w-4 h-4" /> Back to Portal
              </a>
            </Button>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground font-medium">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                    <User className="w-3 h-3 text-primary" />
                  </div>
                  {user.displayName}
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 border-white/10 bg-white/5 hover:bg-white/10">
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </div>
            ) : (
              <Button variant="default" size="sm" onClick={handleLogin} className="gap-2">
                <LogIn className="w-4 h-4" /> Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-24 pb-16 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/10 blur-[120px] rounded-full opacity-50 -z-10" />
        <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-xs uppercase tracking-widest animate-fade-in">
            <Sparkles className="w-3.5 h-3.5" />
            Empowered by Gemini AI
          </div>
          <h1 className="text-6xl md:text-8xl font-headline font-black tracking-tighter leading-[0.9] animate-fade-in">
            Discover Your Next <br />
            <span className="text-primary italic">Masterpiece</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-in opacity-80" style={{ animationDelay: "0.1s" }}>
            The AI cinematic oracle that understands your mood. Get tailored recommendations that transcend generic categories.
          </p>
          <div className="pt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <Button size="lg" className="rounded-full px-8 h-14 text-lg font-bold gap-3 shadow-xl shadow-primary/20" onClick={() => document.getElementById("discovery-form")?.scrollIntoView({ behavior: "smooth" })}>
              <Search className="w-5 h-5" /> Start Discovery
            </Button>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <section className="px-6">
        <div className="container mx-auto max-w-6xl">
          <Tabs defaultValue="discover" className="space-y-12">
            <div className="flex justify-center sticky top-20 z-40 py-4 pointer-events-none">
              <TabsList className="bg-card/80 backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl shadow-2xl pointer-events-auto">
                <TabsTrigger value="discover" className="rounded-xl px-10 py-2.5 gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <Clapperboard className="w-4 h-4" /> Discover
                </TabsTrigger>
                {user && (
                  <TabsTrigger value="watchlist" className="rounded-xl px-10 py-2.5 gap-2 data-[state=active]:bg-primary data-[state=active]:text-white">
                    <Bookmark className="w-4 h-4" /> Watchlist
                  </TabsTrigger>
                )}
              </TabsList>
            </div>

            <TabsContent value="discover" className="space-y-24 animate-fade-in">
              {/* Trending */}
              <div className="space-y-10">
                <div className="flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                      <TrendingUp className="w-4 h-4" />
                      Critically Acclaimed
                    </div>
                    <h2 className="text-3xl font-headline font-black tracking-tight">Trending Now</h2>
                  </div>
                  <Separator className="flex-1 bg-white/5 mb-3 mx-8 hidden md:block" />
                </div>
                <Carousel className="w-full" opts={{ align: "start", loop: true }}>
                  <CarouselContent className="-ml-4">
                    {trendingMovies.map((movie, index) => (
                      <CarouselItem key={index} className="pl-4 basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5">
                        <MovieCard movie={movie as any} onClick={() => handleMovieClick(movie)} />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <div className="hidden md:flex gap-2 absolute -top-14 right-0">
                    <CarouselPrevious className="static translate-y-0 border-white/10 bg-card hover:bg-white/5" />
                    <CarouselNext className="static translate-y-0 border-white/10 bg-card hover:bg-white/5" />
                  </div>
                </Carousel>
              </div>

              {/* Form */}
              <div id="discovery-form" className="max-w-4xl mx-auto">
                <div className="bg-card/30 backdrop-blur-md border border-white/10 rounded-[40px] p-8 md:p-16 shadow-inner relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                  <div className="mb-12 text-center relative z-10 space-y-2">
                    <h2 className="text-4xl font-headline font-black tracking-tight">Custom Discovery</h2>
                    <p className="text-muted-foreground text-lg">Define your mood, themes, and genres to begin.</p>
                  </div>
                  <MovieRecommendationForm onSubmit={handleFormSubmit} isLoading={isLoading} />
                </div>
              </div>

              {/* Results */}
              {recommendations.length > 0 && (
                <div id="discovery-results" className="space-y-12 pt-10">
                  <div className="flex items-center gap-6">
                    <h2 className="text-4xl font-headline font-black tracking-tight shrink-0">The Sage's <span className="text-primary italic">Picks</span></h2>
                    <Separator className="flex-1 bg-white/5" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-10">
                    {recommendations.map((movie, index) => (
                      <MovieCard key={index} movie={movie} onClick={() => handleMovieClick(movie)} />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {user && (
              <TabsContent value="watchlist" className="animate-fade-in">
                <div className="space-y-16 pt-8">
                  <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider">
                        <Bookmark className="w-4 h-4" />
                        Saved For Later
                      </div>
                      <h2 className="text-3xl font-headline font-black tracking-tight">Your Watchlist</h2>
                    </div>
                    <Separator className="flex-1 bg-white/5 mb-3 mx-8 hidden md:block" />
                  </div>
                  
                  {savedMovies && savedMovies.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                      {savedMovies.map((movie: any) => (
                        <MovieCard key={movie.id} movie={movie} onClick={() => handleMovieClick(movie)} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-32 bg-card/10 rounded-[40px] border-2 border-dashed border-white/5">
                      <Bookmark className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-10" />
                      <h3 className="text-2xl font-black mb-2">Watchlist Empty</h3>
                      <p className="text-muted-foreground mb-8">Start exploring the cinematic universe to add movies here.</p>
                      <Button variant="default" className="rounded-full px-8" onClick={() => {
                        const discoverTab = document.querySelector('[value="discover"]') as HTMLElement;
                        discoverTab?.click();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}>
                        Explore Discovery
                      </Button>
                    </div>
                  )}
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-40 py-20 border-t border-white/5 bg-black/20 text-center px-6">
        <div className="container mx-auto">
          <div className="flex flex-col items-center gap-6 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Film className="text-white w-7 h-7" />
            </div>
            <span className="text-3xl font-headline font-black tracking-tighter">CineSage AI</span>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              Elevating the art of movie discovery through advanced artificial intelligence and human-centric design.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            <a href="https://dharmendra-1afe1.web.app/" className="hover:text-primary transition-colors">Portal Home</a>
            <span className="hidden sm:inline opacity-20">•</span>
            <span>© 2024 CineSage AI</span>
            <span className="hidden sm:inline opacity-20">•</span>
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>

      {/* Detail Dialog */}
      <MovieDetailDialog
        movie={selectedMovie}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
}
