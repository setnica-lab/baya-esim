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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      guest_orders: {
        Row: {
          activation_code: string | null
          amount: number
          created_at: string
          currency: string
          data_label: string | null
          duration_label: string | null
          email: string
          error_message: string | null
          iccid: string | null
          id: string
          omax_order_id: string | null
          omax_transaction_id: string | null
          package_id: string
          package_name: string
          qr_code: string | null
          status: string
          updated_at: string
        }
        Insert: {
          activation_code?: string | null
          amount: number
          created_at?: string
          currency?: string
          data_label?: string | null
          duration_label?: string | null
          email: string
          error_message?: string | null
          iccid?: string | null
          id?: string
          omax_order_id?: string | null
          omax_transaction_id?: string | null
          package_id: string
          package_name: string
          qr_code?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          activation_code?: string | null
          amount?: number
          created_at?: string
          currency?: string
          data_label?: string | null
          duration_label?: string | null
          email?: string
          error_message?: string | null
          iccid?: string | null
          id?: string
          omax_order_id?: string | null
          omax_transaction_id?: string | null
          package_id?: string
          package_name?: string
          qr_code?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          area_code: string
          area_name: string
          created_at: string
          currency: string
          data_gb: number | null
          days: number | null
          id: string
          package_name: string
          payment_method: string | null
          scope: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          area_code: string
          area_name: string
          created_at?: string
          currency?: string
          data_gb?: number | null
          days?: number | null
          id?: string
          package_name: string
          payment_method?: string | null
          scope: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          area_code?: string
          area_name?: string
          created_at?: string
          currency?: string
          data_gb?: number | null
          days?: number | null
          id?: string
          package_name?: string
          payment_method?: string | null
          scope?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      packages: {
        Row: {
          active: boolean
          area_code: string
          area_name: string
          badge: string | null
          category: string | null
          country_codes: string[]
          created_at: string
          currency: string
          data_gb: number
          days: number
          description: string | null
          id: string
          image_url: string | null
          metadata: Json
          operator_name: string | null
          price: number
          region: string | null
          scope: string
          slug: string
          sort_order: number
          technology: string | null
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          area_code: string
          area_name: string
          badge?: string | null
          category?: string | null
          country_codes?: string[]
          created_at?: string
          currency?: string
          data_gb: number
          days: number
          description?: string | null
          id?: string
          image_url?: string | null
          metadata?: Json
          operator_name?: string | null
          price: number
          region?: string | null
          scope: string
          slug: string
          sort_order?: number
          technology?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          area_code?: string
          area_name?: string
          badge?: string | null
          category?: string | null
          country_codes?: string[]
          created_at?: string
          currency?: string
          data_gb?: number
          days?: number
          description?: string | null
          id?: string
          image_url?: string | null
          metadata?: Json
          operator_name?: string | null
          price?: number
          region?: string | null
          scope?: string
          slug?: string
          sort_order?: number
          technology?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          currency: string
          full_name: string | null
          id: string
          language: string
          onboarded: boolean
          phone: string | null
          referral_code: string
          referred_by: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          currency?: string
          full_name?: string | null
          id?: string
          language?: string
          onboarded?: boolean
          phone?: string | null
          referral_code: string
          referred_by?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          currency?: string
          full_name?: string | null
          id?: string
          language?: string
          onboarded?: boolean
          phone?: string | null
          referral_code?: string
          referred_by?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          bonus_amount: number
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
          status: string
        }
        Insert: {
          bonus_amount?: number
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
          status?: string
        }
        Update: {
          bonus_amount?: number
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      regions: {
        Row: {
          active: boolean
          country_names: string[]
          created_at: string
          description: string | null
          emoji: string | null
          id: string
          image_url: string | null
          name: string
          slug: string
          sort_order: number
          sr_name: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          country_names?: string[]
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          image_url?: string | null
          name: string
          slug: string
          sort_order?: number
          sr_name?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          country_names?: string[]
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
          sort_order?: number
          sr_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sims: {
        Row: {
          activation_code: string | null
          created_at: string
          data_used_mb: number
          expires_at: string | null
          iccid: string | null
          id: string
          order_id: string | null
          qr_code: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activation_code?: string | null
          created_at?: string
          data_used_mb?: number
          expires_at?: string | null
          iccid?: string | null
          id?: string
          order_id?: string | null
          qr_code?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activation_code?: string | null
          created_at?: string
          data_used_mb?: number
          expires_at?: string | null
          iccid?: string | null
          id?: string
          order_id?: string | null
          qr_code?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sims_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          kind: string
          meta: Json | null
          reference: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          kind: string
          meta?: Json | null
          reference?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          kind?: string
          meta?: Json | null
          reference?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          bonus: number
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          bonus?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          bonus?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
