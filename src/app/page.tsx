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
  LayoutDashboard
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
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function CineSagePage() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const auth = useAuth();
  const { user } = useUser();
  const { firestore } = useFirestore();

  const trendingMovies = [
    { title: "Interstellar", releaseYear: 2014, director: "Christopher Nolan", synopsis: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", posterThumbnailUrl: PlaceHolderImages.find(i => i.id === 'trending-1')?.imageUrl, cast: ["Matthew McConaughey", "Anne Hathaway"], trailerLink: "https://www.youtube.com/watch?v=zSWdZVtXT7E" },
    { title: "Dune: Part Two", releaseYear: 2024, director: "Denis Villeneuve", synopsis: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators.", posterThumbnailUrl: PlaceHolderImages.find(i => i.id === 'trending-2')?.imageUrl, cast: ["Timothée Chalamet", "Zendaya"], trailerLink: "https://www.youtube.com/watch?v=Way9Dexny3w" },
    { title: "Inception", releaseYear: 2010, director: "Christopher Nolan", synopsis: "A thief who steals corporate secrets through the use of dream-sharing technology.", posterThumbnailUrl: PlaceHolderImages.find(i => i.id === 'trending-3')?.imageUrl, cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt"], trailerLink: "https://www.youtube.com/watch?v=YoHD9XEInc0" },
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
      <nav className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-0 z-50 pt-safe">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={goToPortal} className="rounded-full hover:bg-white/5 md:hidden">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Film className="text-white w-5 h-5" />
            </div>
            <span className="text-lg font-headline font-black tracking-tighter hidden sm:block">CineSage AI</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={goToPortal} 
              className="rounded-full hidden md:flex h-9 bg-white/5 border-white/10 gap-2"
            >
              <LayoutDashboard className="w-4 h-4" /> Back to Portal
            </Button>
            {user ? (
              <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full h-9 w-9 text-muted-foreground hover:text-foreground">
                <LogOut className="w-4 h-4" />
              </Button>
            ) : (
              <Button variant="default" size="sm" onClick={handleLogin} className="rounded-full h-9 px-4 font-bold">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 pt-6 max-w-4xl">
        <Tabs defaultValue="discover" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-2xl h-12 sticky top-[72px] z-40 backdrop-blur-lg">
            <TabsTrigger value="discover" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:shadow-lg transition-all font-bold">Discover</TabsTrigger>
            <TabsTrigger value="watchlist" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:shadow-lg transition-all font-bold">Watchlist</TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="space-y-10 animate-fade-in">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" /> Trending Now
                </h2>
              </div>
              <Carousel className="w-full">
                <CarouselContent className="-ml-2">
                  {trendingMovies.map((movie, index) => (
                    <CarouselItem key={index} className="pl-2 basis-[85%] sm:basis-1/2 md:basis-1/3">
                      <MovieCard movie={movie as any} onClick={() => handleMovieClick(movie)} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </section>

            <section className="bg-card/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Sparkles className="w-24 h-24 text-primary" />
              </div>
              <div className="text-center mb-8 relative z-10">
                <h3 className="text-3xl font-black tracking-tight mb-2">AI Movie Sage</h3>
                <p className="text-muted-foreground font-medium">Describe your mood, and I'll find your next masterpiece.</p>
              </div>
              <MovieRecommendationForm onSubmit={handleFormSubmit} isLoading={isLoading} />
            </section>

            {recommendations.length > 0 && (
              <section id="discovery-results" className="space-y-6 animate-fade-in pb-10">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/10" />
                  <h3 className="text-xl font-black italic text-primary px-4">The Sage's Picks</h3>
                  <div className="h-px flex-1 bg-white/10" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {recommendations.map((movie, index) => (
                    <MovieCard key={index} movie={movie} onClick={() => handleMovieClick(movie)} />
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="watchlist" className="animate-fade-in">
             {user ? (
               <div className="space-y-6">
                 <div className="flex items-center justify-between">
                   <h2 className="text-2xl font-black">My Watchlist</h2>
                   <Badge variant="outline" className="border-white/10 bg-white/5 font-bold">
                    {savedMovies?.length || 0} Movies
                   </Badge>
                 </div>
                 {savedMovies && savedMovies.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-20">
                      {savedMovies.map((movie: any) => (
                        <MovieCard key={movie.id} movie={movie} onClick={() => handleMovieClick(movie)} />
                      ))}
                    </div>
                 ) : (
                   <div className="text-center py-32 opacity-30">
                     <Bookmark className="w-16 h-16 mx-auto mb-6" />
                     <p className="text-lg font-bold">Your cinematic journey starts here.</p>
                     <p className="text-sm">Save recommendations to view them later.</p>
                   </div>
                 )}
               </div>
             ) : (
               <div className="text-center py-32 space-y-6 glass-card rounded-[2.5rem]">
                 <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bookmark className="w-8 h-8 text-primary" />
                 </div>
                 <div>
                    <h3 className="text-xl font-black mb-2">Personal Watchlist</h3>
                    <p className="text-muted-foreground mb-6">Sign in to sync your collection across devices.</p>
                    <Button onClick={handleLogin} className="rounded-full px-8 h-12 font-bold shadow-xl shadow-primary/20">
                      Sign In with Google
                    </Button>
                 </div>
               </div>
             )}
          </TabsContent>
        </Tabs>
      </div>

      <footer className="mt-20 border-t border-white/5 py-12 px-4 text-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="flex items-center justify-center gap-2 opacity-50">
            <Film className="w-4 h-4" />
            <span className="text-xs font-black tracking-widest uppercase">CineSage AI</span>
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            Part of the Org Portal ecosystem. Discover and track your cinematic adventures.
          </p>
          <Button variant="link" onClick={goToPortal} className="text-primary font-bold">
            Back to Organization Portal <ExternalLink className="ml-2 w-3 h-3" />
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

function Badge({ children, variant = "default", className = "" }: { children: React.ReactNode, variant?: string, className?: string }) {
  const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors";
  const variants: any = {
    default: "bg-primary text-primary-foreground",
    outline: "border text-foreground",
  };
  return <div className={`${base} ${variants[variant]} ${className}`}>{children}</div>;
}