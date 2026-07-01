"use client";

import React, { useState } from "react";
import { Sparkles, Clapperboard, Film, LogIn, LogOut, User, Bookmark } from "lucide-react";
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

export default function CineSagePage() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const auth = useAuth();
  const { user } = useUser();
  const { firestore } = useFirestore();

  // Fetch saved recommendations if user is logged in
  const savedQuery = user ? query(
    collection(firestore, 'users', user.uid, 'savedRecommendations'),
    orderBy('savedAt', 'desc'),
    limit(6)
  ) : null;
  const { data: savedMovies } = useCollection(savedQuery);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      // Errors are handled by FirebaseErrorListener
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
      setTimeout(() => {
        document.getElementById("discovery-results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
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
      {/* Navigation Bar */}
      <nav className="border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="text-primary w-6 h-6" />
            <span className="text-xl font-headline font-black tracking-tighter">CineSage AI</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="w-4 h-4" />
                  {user.displayName}
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={handleLogin} className="gap-2 border-primary/50 text-primary hover:bg-primary/10">
                <LogIn className="w-4 h-4" /> Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative py-20 px-6 overflow-hidden">
        <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-4 animate-fade-in">
            <Sparkles className="w-4 h-4" />
            AI-Powered Discovery
          </div>
          <h1 className="text-5xl md:text-7xl font-headline font-black tracking-tight animate-fade-in">
            Your Personal <span className="text-primary italic">Cinematic</span> Oracle
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Meet CineSage AI. Tell us your mood or favorite themes, and we'll curate the perfect cinematic experience tailored just for you.
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <section className="px-6">
        <div className="container mx-auto max-w-6xl">
          <Tabs defaultValue="discover" className="space-y-12">
            <div className="flex justify-center">
              <TabsList className="bg-card/50 border border-white/10 p-1 rounded-xl">
                <TabsTrigger value="discover" className="rounded-lg px-8 py-2 gap-2">
                  <Clapperboard className="w-4 h-4" /> Discover
                </TabsTrigger>
                {user && (
                  <TabsTrigger value="watchlist" className="rounded-lg px-8 py-2 gap-2">
                    <Bookmark className="w-4 h-4" /> Watchlist
                  </TabsTrigger>
                )}
              </TabsList>
            </div>

            <TabsContent value="discover" className="space-y-16 animate-fade-in">
              <div className="max-w-4xl mx-auto bg-card border border-white/5 rounded-3xl p-8 md:p-12 shadow-2xl">
                <div className="mb-10 text-center">
                  <h2 className="text-3xl font-headline font-bold mb-3">Start Discovery</h2>
                  <p className="text-muted-foreground">What kind of cinematic journey are you seeking today?</p>
                </div>
                <MovieRecommendationForm onSubmit={handleFormSubmit} isLoading={isLoading} />
              </div>

              {recommendations.length > 0 && (
                <div id="discovery-results" className="space-y-12 pt-10">
                  <div className="flex items-center gap-6">
                    <h2 className="text-3xl font-headline font-bold shrink-0">The Sage's Picks</h2>
                    <Separator className="flex-1 bg-white/5" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {recommendations.map((movie, index) => (
                      <MovieCard key={index} movie={movie} onClick={() => handleMovieClick(movie)} />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {user && (
              <TabsContent value="watchlist" className="animate-fade-in">
                <div className="space-y-12">
                  <div className="flex items-center gap-6">
                    <h2 className="text-3xl font-headline font-bold shrink-0">Your Watchlist</h2>
                    <Separator className="flex-1 bg-white/5" />
                  </div>
                  {savedMovies && savedMovies.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      {savedMovies.map((movie: any) => (
                        <MovieCard key={movie.id} movie={movie} onClick={() => handleMovieClick(movie)} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-card/20 rounded-3xl border border-dashed border-white/10">
                      <Bookmark className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <h3 className="text-xl font-bold mb-2">Your watchlist is empty</h3>
                      <p className="text-muted-foreground">Discover and save movies to see them here.</p>
                      <Button variant="link" onClick={() => {
                        const discoverTab = document.querySelector('[value="discover"]') as HTMLElement;
                        discoverTab?.click();
                      }}>
                        Go to Discovery
                      </Button>
                    </div>
                  )}
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </section>

      {/* Footer Branding */}
      <footer className="mt-20 py-10 border-t border-white/5 text-center px-6">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Film className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-headline font-black tracking-tighter">CineSage AI</span>
        </div>
        <p className="text-sm text-muted-foreground">Crafting better movie nights with intelligent curation.</p>
      </footer>

      {/* Detail View */}
      <MovieDetailDialog
        movie={selectedMovie}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
}
