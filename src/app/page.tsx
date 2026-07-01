"use client";

import React, { useState } from "react";
import { Sparkles, Clapperboard, Film, ChevronRight, LogIn, LogOut, User } from "lucide-react";
import { generatePersonalizedMovieRecommendations } from "@/ai/flows/generate-personalized-movie-recommendations";
import { MovieRecommendationForm } from "@/components/movie/movie-recommendation-form";
import { MovieCard } from "@/components/movie/movie-card";
import { MovieDetailDialog } from "@/components/movie/movie-detail-dialog";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useAuth, useUser } from "@/firebase";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

export default function CineSagePage() {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const auth = useAuth();
  const { user } = useUser();

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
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
        document.getElementById("recommendations-list")?.scrollIntoView({ behavior: "smooth" });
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
              <Button variant="primary" size="sm" onClick={handleLogin} className="gap-2">
                <LogIn className="w-4 h-4" /> Login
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
            Discover Your Next <span className="text-primary italic">Cinematic</span> Journey
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Meet CineSage AI — your personal film expert. Tell us your mood, favorite genres, or themes, and we'll curate the perfect watch list.
          </p>
        </div>
      </header>

      {/* Discovery Form Section */}
      <section className="px-6">
        <div className="container mx-auto max-w-4xl bg-card border border-white/5 rounded-3xl p-8 md:p-12 shadow-2xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-headline font-bold mb-3 flex items-center justify-center gap-3">
              <Clapperboard className="w-8 h-8 text-primary" /> Start Discovery
            </h2>
            <p className="text-muted-foreground">Customize your preferences to receive tailored movie recommendations.</p>
          </div>
          
          <MovieRecommendationForm onSubmit={handleFormSubmit} isLoading={isLoading} />
        </div>
      </section>

      {/* Recommendations List Section */}
      {recommendations.length > 0 && (
        <section id="recommendations-list" className="px-6 py-20 mt-10">
          <div className="container mx-auto max-w-6xl space-y-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-headline font-bold mb-2">The Sage's Picks</h2>
                <p className="text-muted-foreground">Based on your unique cinematic profile.</p>
              </div>
              <Separator className="flex-1 bg-white/5 md:mx-8" />
              <div className="text-sm text-primary font-medium flex items-center gap-1">
                Generated by CineSage AI <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendations.map((movie, index) => (
                <MovieCard
                  key={index}
                  movie={movie}
                  onClick={() => handleMovieClick(movie)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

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
