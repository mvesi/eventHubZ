// Hand-authored types for v1. These mirror the SQL migrations in /supabase/migrations.
// You can regenerate from a live project with `npm run gen:types`.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "admin" | "planner" | "staff";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          title: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          title?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: UserRole;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };

      schedule_items: {
        Row: {
          id: string;
          date: string; // 'YYYY-MM-DD'
          start_time: string; // 'HH:MM:SS'
          end_time: string; // 'HH:MM:SS'
          location: string | null;
          planner_notes: string | null;
          team_notes: string | null;
          completed: boolean;
          external_key: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          start_time: string;
          end_time: string;
          location?: string | null;
          planner_notes?: string | null;
          team_notes?: string | null;
          completed?: boolean;
          external_key?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["schedule_items"]["Insert"]>;
        Relationships: [];
      };

      schedule_assignments: {
        Row: {
          id: string;
          schedule_item_id: string;
          profile_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          schedule_item_id: string;
          profile_id: string;
        };
        Update: {
          schedule_item_id?: string;
          profile_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      // Convenience view joining items with their assignee profiles.
      // (GenericNonUpdatableView shape: Row + Relationships.)
      schedule_with_assignees: {
        Row: {
          id: string;
          date: string;
          start_time: string;
          end_time: string;
          location: string | null;
          planner_notes: string | null;
          team_notes: string | null;
          completed: boolean;
          external_key: string | null;
          created_at: string;
          updated_at: string;
          assignees: Database["public"]["Tables"]["profiles"]["Row"][];
        };
        Relationships: [];
      };
    };
    Functions: {
      upsert_schedule_item_with_assignees: {
        Args: {
          p_date: string;
          p_start_time: string;
          p_end_time: string;
          p_location?: string | null;
          p_planner_notes?: string | null;
          p_team_notes?: string | null;
          p_assignee_ids?: string[];
          p_external_key?: string | null;
        };
        Returns: string;
      };
    };
    Enums: {
      user_role: "admin" | "planner" | "staff";
    };
  };
}
