"use client";

import React, { useState, useMemo, useEffect } from "react";
import { 
  Sparkles, 
  Film, 
  LogOut, 
  Bookmark, 
  TrendingUp, 
  ExternalLink,
  ChevronLeft,
  LayoutDashboard,
  Clapperboard,
  Search,
  Zap
} from "lucide-react";
import { generatePersonalizedMovieRecommendations } from "@/ai/flows/generate-personalized-movie-recommendations";
import { MovieRecommendationForm } from "@/components/movie/movie-recommendation-form";
import { MovieCard } from "@/components/movie/movie-card";
import { MovieDetailDialog } from "@/components/movie/movie-detail-dialog";
import { Button } from "@/components/ui/button";
import { useAuth, useUser, useFirestore, useCollection } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

export default function CineSagePage() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const auth = useAuth();
  const { user } = useUser();
  const { firestore } = useFirestore();

  const trendingMovies = [
    { 
      title: "Interstellar", 
      releaseYear: 2014, 
      director: "Christopher Nolan", 
      synopsis: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", 
      posterThumbnailUrl: "https://picsum.photos/seed/trending1/400/600", 
      cast: ["Matthew McConaughey", "Anne Hathaway"], 
      trailerLink: "https://www.youtube.com/watch?v=zSWdZVtXT7E" 
    },
    { 
      title: "Dune: Part Two", 
      releaseYear: 2024, 
      director: "Denis Villeneuve", 
      synopsis: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators.", 
      posterThumbnailUrl: "https://picsum.photos/seed/trending2/400/600", 
      cast: ["Timothée Chalamet", "Zendaya"], 
      trailerLink: "https://www.youtube.com/watch?v=Way9Dexny3w" 
    },
    { 
      title: "Inception", 
      releaseYear: 2010, 
      director: "Christopher Nolan", 
      synopsis: "A thief who steals corporate secrets through the use of dream-sharing technology.", 
      posterThumbnailUrl: "https://picsum.photos/seed/trending3/400/600", 
      cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt"], 
      trailerLink: "https://www.youtube.com/watch?v=YoHD9XEInc0" 
    },
  ];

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
    } catch (error) {}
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

  const goToPortal = () => {
    window.location.href = "https://dharmendra-1afe1.web.app/";
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 safe-bottom">
      {/* Premium Gradient Navbar */}
      <nav className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-0 z-50 pt-safe">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={goToPortal} className="rounded-full hover:bg-white/5 md:hidden">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <Film className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-headline font-black tracking-tighter hidden sm:block">CineSage AI</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={goToPortal} 
              className="rounded-full hidden md:flex h-9 bg-white/5 border-white/10 gap-2 hover:bg-white/10"
            >
              <LayoutDashboard className="w-4 h-4" /> Back to Portal
            </Button>
            {user ? (
              <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full h-9 w-9 text-muted-foreground hover:text-foreground">
                <LogOut className="w-4 h-4" />
              </Button>
            ) : (
              <Button variant="default" size="sm" onClick={handleLogin} className="rounded-full h-9 px-5 font-bold shadow-lg shadow-primary/20">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 pt-6 max-w-4xl">
        <Tabs defaultValue="discover" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1.5 rounded-2xl h-14 sticky top-[76px] z-40 backdrop-blur-lg border border-white/5">
            <TabsTrigger value="discover" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl transition-all font-black text-sm uppercase tracking-widest">
              <Search className="w-4 h-4 mr-2" /> Discover
            </TabsTrigger>
            <TabsTrigger value="watchlist" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-xl transition-all font-black text-sm uppercase tracking-widest">
              <Bookmark className="w-4 h-4 mr-2" /> Watchlist
            </TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="space-y-12 animate-fade-in">
            {/* Trending Carousel */}
            <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-2xl font-black flex items-center gap-2 italic">
                  <TrendingUp className="w-6 h-6 text-primary" /> Trending Now
                </h2>
              </div>
              <Carousel className="w-full">
                <CarouselContent className="-ml-4">
                  {trendingMovies.map((movie, index) => (
                    <CarouselItem key={index} className="pl-4 basis-[85%] sm:basis-1/2 md:basis-1/3">
                      <MovieCard movie={movie as any} onClick={() => handleMovieClick(movie)} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </section>

            {/* AI Sage Form Section */}
            <section className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-accent/5 to-transparent rounded-[3rem] blur-3xl -z-10" />
              <div className="bg-card/40 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-10 -right-10 p-12 opacity-5 group-hover:opacity-10 transition-opacity duration-1000">
                  <Sparkles className="w-48 h-48 text-primary" />
                </div>
                <div className="text-center mb-10 relative z-10">
                  <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 mb-4">
                    <Zap className="w-8 h-8 text-primary fill-primary" />
                  </div>
                  <h3 className="text-4xl font-black tracking-tighter mb-3 leading-none">The Movie Sage</h3>
                  <p className="text-muted-foreground font-medium text-lg">Tell me your vibe, and I'll find your next masterpiece.</p>
                </div>
                <MovieRecommendationForm onSubmit={handleFormSubmit} isLoading={isLoading} />
              </div>
            </section>

            {/* Recommendations Grid */}
            {recommendations.length > 0 && (
              <section id="discovery-results" className="space-y-8 animate-fade-in pb-10">
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
                  <h3 className="text-2xl font-black italic text-primary px-4 tracking-tighter">Recommended for You</h3>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {recommendations.map((movie, index) => (
                    <MovieCard key={index} movie={movie} onClick={() => handleMovieClick(movie)} />
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="watchlist" className="animate-fade-in">
             {user ? (
               <div className="space-y-8">
                 <div className="flex items-center justify-between px-2">
                   <h2 className="text-3xl font-black tracking-tighter">My Watchlist</h2>
                   <Badge variant="outline" className="border-white/10 bg-white/5 font-black px-4 py-1.5 rounded-xl uppercase tracking-widest text-[10px]">
                    {savedMovies?.length || 0} Titles
                   </Badge>
                 </div>
                 {savedMovies && savedMovies.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-20">
                      {savedMovies.map((movie: any) => (
                        <MovieCard key={movie.id} movie={movie} onClick={() => handleMovieClick(movie)} />
                      ))}
                    </div>
                 ) : (
                   <div className="text-center py-40 bg-white/5 rounded-[3rem] border border-dashed border-white/10">
                     <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Bookmark className="w-10 h-10 text-primary/40" />
                     </div>
                     <p className="text-xl font-black italic mb-2">Empty Reels...</p>
                     <p className="text-muted-foreground font-medium">Save movies you discover to see them here.</p>
                   </div>
                 )}
               </div>
             ) : (
               <div className="text-center py-32 space-y-8 glass-card rounded-[3rem] border-white/10 overflow-hidden relative">
                 <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 -z-10" />
                 <div className="w-20 h-20 bg-primary/20 rounded-[2rem] flex items-center justify-center mx-auto mb-4 rotate-3">
                    <Bookmark className="w-10 h-10 text-primary" />
                 </div>
                 <div>
                    <h3 className="text-3xl font-black tracking-tighter mb-3">Sync Your Cinema</h3>
                    <p className="text-muted-foreground font-medium mb-8 max-w-xs mx-auto text-lg leading-snug">Sign in to save recommendations across all your devices.</p>
                    <Button onClick={handleLogin} className="rounded-full px-10 h-14 font-black text-base shadow-2xl shadow-primary/30 hover:scale-105 transition-transform">
                      Sign In with Google
                    </Button>
                 </div>
               </div>
             )}
          </TabsContent>
        </Tabs>
      </div>

      <footer className="mt-24 border-t border-white/5 py-16 px-4 text-center bg-card/20">
        <div className="max-w-md mx-auto space-y-8">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-2">
              <Film className="w-5 h-5 opacity-40" />
            </div>
            <span className="text-sm font-black tracking-[0.4em] uppercase text-muted-foreground/60">CineSage AI</span>
          </div>
          <p className="text-muted-foreground/80 text-base font-medium leading-relaxed">
            Elevating your cinematic journey through the power of Generative AI. Part of the Org Portal ecosystem.
          </p>
          <Button variant="link" onClick={goToPortal} className="text-primary font-black uppercase tracking-widest text-xs hover:text-accent transition-colors">
            Return to Portal <ExternalLink className="ml-2 w-3.5 h-3.5" />
          </Button>
        </div>
      </footer>

      <MovieDetailDialog
        movie={selectedMovie}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
}
