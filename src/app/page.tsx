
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

  const trendingMovies = [
    { title: "Interstellar", releaseYear: 2014, director: "Christopher Nolan", synopsis: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", posterThumbnailUrl: "https://picsum.photos/seed/interstellar/400/600", cast: ["Matthew McConaughey", "Anne Hathaway"], trailerLink: "https://www.youtube.com/watch?v=zSWdZVtXT7E" },
    { title: "Dune: Part Two", releaseYear: 2024, director: "Denis Villeneuve", synopsis: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.", posterThumbnailUrl: "https://picsum.photos/seed/dune2/400/600", cast: ["Timothée Chalamet", "Zendaya"], trailerLink: "https://www.youtube.com/watch?v=Way9Dexny3w" },
    { title: "Inception", releaseYear: 2010, director: "Christopher Nolan", synopsis: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea.", posterThumbnailUrl: "https://picsum.photos/seed/inception/400/600", cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt"], trailerLink: "https://www.youtube.com/watch?v=YoHD9XEInc0" },
    { title: "The Dark Knight", releaseYear: 2008, director: "Christopher Nolan", synopsis: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest tests.", posterThumbnailUrl: "https://picsum.photos/seed/darkknight/400/600", cast: ["Christian Bale", "Heath Ledger"], trailerLink: "https://www.youtube.com/watch?v=EXeTwQWaywY" },
    { title: "Everything Everywhere All at Once", releaseYear: 2022, director: "Daniels", synopsis: "A middle-aged Chinese immigrant is swept up into an insane adventure in the multiverse.", posterThumbnailUrl: "https://picsum.photos/seed/eeaao/400/600", cast: ["Michelle Yeoh", "Ke Huy Quan"], trailerLink: "https://www.youtube.com/watch?v=wxN1T1uxQ2g" },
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

  return (
    <div className="min-h-screen bg-background text-foreground pb-10 touch-none">
      <nav className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Film className="text-white w-5 h-5" />
            </div>
            <span className="text-lg font-headline font-black tracking-tighter">CineSage AI</span>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full h-9 bg-white/5 border-white/10">
                <LogOut className="w-4 h-4 mr-1" /> Logout
              </Button>
            ) : (
              <Button variant="default" size="sm" onClick={handleLogin} className="rounded-full h-9 px-4">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 pt-8">
        <Tabs defaultValue="discover" className="space-y-8">
          <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-2xl h-12">
            <TabsTrigger value="discover" className="rounded-xl data-[state=active]:bg-primary">Discover</TabsTrigger>
            <TabsTrigger value="watchlist" className="rounded-xl data-[state=active]:bg-primary">Watchlist</TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="space-y-12 pb-20">
            <div className="space-y-4">
              <h2 className="text-xl font-black flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" /> Trending Now
              </h2>
              <Carousel className="w-full">
                <CarouselContent className="-ml-2">
                  {trendingMovies.map((movie, index) => (
                    <CarouselItem key={index} className="pl-2 basis-[45%] sm:basis-1/3 md:basis-1/4">
                      <MovieCard movie={movie as any} onClick={() => handleMovieClick(movie)} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>

            <div className="bg-card/30 border border-white/10 rounded-[32px] p-6 shadow-xl">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-black">AI Discovery</h3>
                <p className="text-muted-foreground text-sm">Let the Sage find your next watch.</p>
              </div>
              <MovieRecommendationForm onSubmit={handleFormSubmit} isLoading={isLoading} />
            </div>

            {recommendations.length > 0 && (
              <div id="discovery-results" className="space-y-6">
                <h3 className="text-2xl font-black italic text-primary">The Sage's Picks</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {recommendations.map((movie, index) => (
                    <MovieCard key={index} movie={movie} onClick={() => handleMovieClick(movie)} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="watchlist">
             {user ? (
               <div className="space-y-6">
                 <h2 className="text-2xl font-black">My Collection</h2>
                 {savedMovies && savedMovies.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {savedMovies.map((movie: any) => (
                        <MovieCard key={movie.id} movie={movie} onClick={() => handleMovieClick(movie)} />
                      ))}
                    </div>
                 ) : (
                   <div className="text-center py-20 opacity-50">
                     <Bookmark className="w-12 h-12 mx-auto mb-4" />
                     <p>Your watchlist is empty.</p>
                   </div>
                 )}
               </div>
             ) : (
               <div className="text-center py-20">
                 <p className="mb-4">Sign in to save movies.</p>
                 <Button onClick={handleLogin}>Sign In with Google</Button>
               </div>
             )}
          </TabsContent>
        </Tabs>
      </div>

      <MovieDetailDialog
        movie={selectedMovie}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
}
