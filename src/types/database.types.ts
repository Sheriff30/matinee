export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  matinee: {
    Tables: {
      bookmarks: {
        Row: {
          user_id: string;
          title: string;
          at: string;
        };
        Insert: {
          user_id?: string;
          title: string;
          at?: string;
        };
        Update: {
          user_id?: string;
          title?: string;
          at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'bookmarks_title_fkey';
            columns: ['title'];
            isOneToOne: false;
            referencedRelation: 'titles';
            referencedColumns: ['slug'];
          },
        ];
      };
      episodes: {
        Row: {
          title: string;
          number: number;
          name_en: string;
          name_ar: string;
          minutes: number;
        };
        Insert: {
          title: string;
          number: number;
          name_en: string;
          name_ar: string;
          minutes: number;
        };
        Update: {
          title?: string;
          number?: number;
          name_en?: string;
          name_ar?: string;
          minutes?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'episodes_title_fkey';
            columns: ['title'];
            isOneToOne: false;
            referencedRelation: 'titles';
            referencedColumns: ['slug'];
          },
        ];
      };
      progress: {
        Row: {
          user_id: string;
          title: string;
          episode: number;
          seconds: number;
          is_finished: boolean;
          at: string;
        };
        Insert: {
          user_id?: string;
          title: string;
          episode?: number;
          seconds: number;
          is_finished?: boolean;
          at?: string;
        };
        Update: {
          user_id?: string;
          title?: string;
          episode?: number;
          seconds?: number;
          is_finished?: boolean;
          at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'progress_title_fkey';
            columns: ['title'];
            isOneToOne: false;
            referencedRelation: 'titles';
            referencedColumns: ['slug'];
          },
        ];
      };
      stars: {
        Row: {
          user_id: string;
          title: string;
          stars: number;
        };
        Insert: {
          user_id?: string;
          title: string;
          stars: number;
        };
        Update: {
          user_id?: string;
          title?: string;
          stars?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'stars_title_fkey';
            columns: ['title'];
            isOneToOne: false;
            referencedRelation: 'titles';
            referencedColumns: ['slug'];
          },
        ];
      };
      titles: {
        Row: {
          slug: string;
          title_en: string;
          title_ar: string;
          year: number;
          category: 'movie' | 'series';
          rating: 'E' | 'PG' | '18+';
          genre: 'adventure' | 'comedy' | 'documentary' | 'drama' | 'nature' | 'space';
          minutes: number;
          about_en: string;
          about_ar: string;
          is_trending: boolean;
          position: number;
        };
        Insert: {
          slug: string;
          title_en: string;
          title_ar: string;
          year: number;
          category: 'movie' | 'series';
          rating: 'E' | 'PG' | '18+';
          genre: 'adventure' | 'comedy' | 'documentary' | 'drama' | 'nature' | 'space';
          minutes: number;
          about_en: string;
          about_ar: string;
          is_trending?: boolean;
          position: number;
        };
        Update: {
          slug?: string;
          title_en?: string;
          title_ar?: string;
          year?: number;
          category?: 'movie' | 'series';
          rating?: 'E' | 'PG' | '18+';
          genre?: 'adventure' | 'comedy' | 'documentary' | 'drama' | 'nature' | 'space';
          minutes?: number;
          about_en?: string;
          about_ar?: string;
          is_trending?: boolean;
          position?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      scores: {
        Args: never;
        Returns: {
          title: string;
          average: number;
          votes: number;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
