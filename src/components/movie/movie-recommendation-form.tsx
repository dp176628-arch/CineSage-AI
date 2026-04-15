
"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles, Clapperboard, Film, Smile, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  genres: z.array(z.string()).min(1, "Select at least one genre"),
  moods: z.array(z.string()).min(1, "Select at least one mood"),
  keywords: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface MovieRecommendationFormProps {
  onSubmit: (values: FormValues) => void;
  isLoading: boolean;
}

const GENRES = ["Action", "Comedy", "Drama", "Sci-Fi", "Horror", "Romance", "Thriller", "Fantasy", "Documentary"];
const MOODS = ["Exciting", "Thought-provoking", "Relaxing", "Dark", "Uplifting", "Romantic", "Scary", "Epic"];

export function MovieRecommendationForm({ onSubmit, isLoading }: MovieRecommendationFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      genres: [],
      moods: [],
      keywords: "",
    },
  });

  const toggleItem = (field: "genres" | "moods", item: string) => {
    const current = form.getValues(field);
    const updated = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item];
    form.setValue(field, updated, { shouldValidate: true });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 animate-fade-in">
        <div className="grid gap-8 md:grid-cols-2">
          {/* Genres */}
          <FormField
            control={form.control}
            name="genres"
            render={({ field }) => (
              <FormItem className="space-y-4">
                <FormLabel className="text-lg font-headline flex items-center gap-2">
                  <Film className="w-5 h-5 text-primary" /> Preferred Genres
                </FormLabel>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map((genre) => (
                    <Badge
                      key={genre}
                      variant={field.value.includes(genre) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer py-1.5 px-4 text-sm transition-all hover:scale-105 active:scale-95",
                        field.value.includes(genre) ? "bg-primary text-primary-foreground" : "hover:border-primary/50"
                      )}
                      onClick={() => toggleItem("genres", genre)}
                    >
                      {genre}
                    </Badge>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Moods */}
          <FormField
            control={form.control}
            name="moods"
            render={({ field }) => (
              <FormItem className="space-y-4">
                <FormLabel className="text-lg font-headline flex items-center gap-2">
                  <Smile className="w-5 h-5 text-accent" /> What's the Vibe?
                </FormLabel>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((mood) => (
                    <Badge
                      key={mood}
                      variant={field.value.includes(mood) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer py-1.5 px-4 text-sm transition-all hover:scale-105 active:scale-95",
                        field.value.includes(mood) ? "bg-accent text-accent-foreground" : "hover:border-accent/50"
                      )}
                      onClick={() => toggleItem("moods", mood)}
                    >
                      {mood}
                    </Badge>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Keywords */}
        <FormField
          control={form.control}
          name="keywords"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg font-headline flex items-center gap-2">
                <Key className="w-5 h-5 text-primary" /> Specific Themes or Keywords
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. space opera, time travel, heist, survival..."
                  className="bg-card/50 border-white/10 focus:border-primary/50 transition-colors h-12"
                  {...field}
                />
              </FormControl>
              <FormDescription>Separate keywords with commas for better AI understanding.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full h-14 text-lg font-headline gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 animate-pulse" /> Consulting the Sage...
            </span>
          ) : (
            <>
              <Clapperboard className="w-6 h-6" /> Generate Recommendations
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
