export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      chunks: {
        Row: {
          citation_ref: string | null
          created_at: string
          document_version_id: string
          embedding: string | null
          embedding_model: string | null
          fictional_amounts: boolean
          heading: string | null
          id: string
          is_example: boolean
          ordinal: number
          text: string
        }
        ComputedFields: never
        Insert: {
          citation_ref?: string | null
          created_at?: string
          document_version_id: string
          embedding?: string | null
          embedding_model?: string | null
          fictional_amounts?: boolean
          heading?: string | null
          id?: string
          is_example?: boolean
          ordinal: number
          text: string
        }
        Update: {
          citation_ref?: string | null
          created_at?: string
          document_version_id?: string
          embedding?: string | null
          embedding_model?: string | null
          fictional_amounts?: boolean
          heading?: string | null
          id?: string
          is_example?: boolean
          ordinal?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "chunks_document_version_id_fkey"
            columns: ["document_version_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          award_year: string | null
          content_hash: string
          created_at: string
          document_version_key: string
          effective_date: string | null
          id: string
          last_modified_date: string | null
          official_url: string
          page_published_date: string | null
          publication_date: string | null
          retrieved_at: string
          source_class: string
          source_status: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          award_year?: string | null
          content_hash: string
          created_at?: string
          document_version_key: string
          effective_date?: string | null
          id?: string
          last_modified_date?: string | null
          official_url: string
          page_published_date?: string | null
          publication_date?: string | null
          retrieved_at?: string
          source_class: string
          source_status?: string
          title?: string | null
        }
        Update: {
          award_year?: string | null
          content_hash?: string
          created_at?: string
          document_version_key?: string
          effective_date?: string | null
          id?: string
          last_modified_date?: string | null
          official_url?: string
          page_published_date?: string | null
          publication_date?: string | null
          retrieved_at?: string
          source_class?: string
          source_status?: string
          title?: string | null
        }
        Relationships: []
      }
      ed_feedback: {
        Row: {
          citation_id: string | null
          comment: string | null
          created_at: string
          helpful: boolean
          id: number
          lookup_mode: string | null
          question: string | null
        }
        ComputedFields: never
        Insert: {
          citation_id?: string | null
          comment?: string | null
          created_at?: string
          helpful: boolean
          id?: never
          lookup_mode?: string | null
          question?: string | null
        }
        Update: {
          citation_id?: string | null
          comment?: string | null
          created_at?: string
          helpful?: boolean
          id?: never
          lookup_mode?: string | null
          question?: string | null
        }
        Relationships: []
      }
      ed_usage_log: {
        Row: {
          ai_tokens: number | null
          capped: boolean
          check_failed: boolean
          created_at: string
          embedding_tokens: number | null
          id: number
          kind: string
          latency_ms: number | null
          mode: string | null
          ok: boolean
          question: string | null
          refused: boolean
          staged: boolean
        }
        ComputedFields: never
        Insert: {
          ai_tokens?: number | null
          capped?: boolean
          check_failed?: boolean
          created_at?: string
          embedding_tokens?: number | null
          id?: never
          kind: string
          latency_ms?: number | null
          mode?: string | null
          ok: boolean
          question?: string | null
          refused?: boolean
          staged?: boolean
        }
        Update: {
          ai_tokens?: number | null
          capped?: boolean
          check_failed?: boolean
          created_at?: string
          embedding_tokens?: number | null
          id?: never
          kind?: string
          latency_ms?: number | null
          mode?: string | null
          ok?: boolean
          question?: string | null
          refused?: boolean
          staged?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      match_chunks: {
        Args: { match_count?: number; query_embedding: string }
        Returns: {
          award_year: string
          citation_ref: string
          content_hash: string
          document_version_key: string
          heading: string
          id: string
          last_modified_date: string
          official_url: string
          ordinal: number
          publication_date: string
          retrieved_at: string
          similarity: number
          source_class: string
          source_status: string
          text: string
          title: string
        }[]
      }
      match_current_chunks: {
        Args: { award: string; match_count?: number; query_embedding: string }
        Returns: {
          award_year: string
          citation_ref: string
          content_hash: string
          document_version_key: string
          heading: string
          id: string
          last_modified_date: string
          official_url: string
          ordinal: number
          publication_date: string
          retrieved_at: string
          similarity: number
          source_class: string
          source_status: string
          text: string
          title: string
        }[]
      }
      match_current_chunks_v2: {
        Args: {
          award: string
          include_staged?: boolean
          match_count?: number
          query_embedding: string
        }
        Returns: {
          award_year: string
          citation_ref: string
          content_hash: string
          document_version_key: string
          fictional_amounts: boolean
          heading: string
          id: string
          is_example: boolean
          last_modified_date: string
          official_url: string
          ordinal: number
          page_published_date: string
          publication_date: string
          retrieved_at: string
          similarity: number
          source_class: string
          source_status: string
          text: string
          title: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
