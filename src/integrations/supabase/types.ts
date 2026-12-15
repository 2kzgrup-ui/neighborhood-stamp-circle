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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_invites: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          email: string
          id: string
          name: string
          phone: string
          phone_digits: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          name: string
          phone?: string
          phone_digits?: never
          user_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string
          phone_digits?: never
          user_id?: string | null
        }
        Relationships: []
      }
      devices: {
        Row: {
          created_at: string
          device_key: string
          id: string
          label: string
          last_seen_at: string
          platform: Database["public"]["Enums"]["device_platform"]
          push_token: string | null
          user_agent: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_key: string
          id?: string
          label?: string
          last_seen_at?: string
          platform?: Database["public"]["Enums"]["device_platform"]
          push_token?: string | null
          user_agent?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_key?: string
          id?: string
          label?: string
          last_seen_at?: string
          platform?: Database["public"]["Enums"]["device_platform"]
          push_token?: string | null
          user_agent?: string
          user_id?: string
        }
        Relationships: []
      }
      establishments: {
        Row: {
          active: boolean
          address: string
          category: string
          created_at: string
          email: string
          id: string
          name: string
          owner_id: string
          owner_name: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string
          category?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          owner_id: string
          owner_name?: string
          phone?: string
        }
        Update: {
          active?: boolean
          address?: string
          category?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          owner_id?: string
          owner_name?: string
          phone?: string
        }
        Relationships: []
      }
      loyalty_cards: {
        Row: {
          created_at: string
          customer_id: string
          establishment_id: string
          id: string
          program_id: string
          public_code: string
          redeemed_count: number
          stamps: number
          wallet_serial: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          establishment_id: string
          id?: string
          program_id: string
          public_code: string
          redeemed_count?: number
          stamps?: number
          wallet_serial?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          establishment_id?: string
          id?: string
          program_id?: string
          public_code?: string
          redeemed_count?: number
          stamps?: number
          wallet_serial?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_cards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_cards_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_cards_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "loyalty_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_programs: {
        Row: {
          active: boolean
          created_at: string
          description: string
          establishment_id: string
          id: string
          name: string
          reward_id: string
          stamps_required: number
          theme: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          establishment_id: string
          id?: string
          name: string
          reward_id: string
          stamps_required: number
          theme?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          establishment_id?: string
          id?: string
          name?: string
          reward_id?: string
          stamps_required?: number
          theme?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_programs_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_programs_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      movements: {
        Row: {
          actor_id: string | null
          amount: number
          card_id: string
          created_at: string
          customer_id: string
          establishment_id: string
          id: string
          note: string
          type: Database["public"]["Enums"]["movement_type"]
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          amount?: number
          card_id: string
          created_at?: string
          customer_id: string
          establishment_id: string
          id?: string
          note?: string
          type: Database["public"]["Enums"]["movement_type"]
        }
        Update: {
          actor_id?: string | null
          amount?: number
          card_id?: string
          created_at?: string
          customer_id?: string
          establishment_id?: string
          id?: string
          note?: string
          type?: Database["public"]["Enums"]["movement_type"]
        }
        Relationships: [
          {
            foreignKeyName: "movements_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movements_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movements_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      redemptions: {
        Row: {
          card_id: string
          created_at: string
          customer_id: string
          establishment_id: string
          id: string
          redeemed_by: string
          reward_id: string | null
          reward_name: string
          stamps_used: number
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          customer_id: string
          establishment_id: string
          id?: string
          redeemed_by: string
          reward_id?: string | null
          reward_name?: string
          stamps_used: number
        }
        Update: {
          card_id?: string
          created_at?: string
          customer_id?: string
          establishment_id?: string
          id?: string
          redeemed_by?: string
          reward_id?: string | null
          reward_name?: string
          stamps_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "redemptions_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          active: boolean
          created_at: string
          description: string
          establishment_id: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          establishment_id: string
          id?: string
          name: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          establishment_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_members: {
        Row: {
          active: boolean
          created_at: string
          display_name: string
          email: string
          establishment_id: string
          id: string
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          display_name?: string
          email?: string
          establishment_id: string
          id?: string
          role?: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          display_name?: string
          email?: string
          establishment_id?: string
          id?: string
          role?: Database["public"]["Enums"]["staff_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_members_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      stamps: {
        Row: {
          card_id: string
          created_at: string
          customer_id: string
          establishment_id: string
          granted_by: string
          id: string
          note: string
          redemption_id: string | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          customer_id: string
          establishment_id: string
          granted_by: string
          id?: string
          note?: string
          redemption_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          card_id?: string
          created_at?: string
          customer_id?: string
          establishment_id?: string
          granted_by?: string
          id?: string
          note?: string
          redemption_id?: string | null
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stamps_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "loyalty_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamps_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamps_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stamps_redemption_id_fkey"
            columns: ["redemption_id"]
            isOneToOne: false
            referencedRelation: "redemptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          establishment_id: string
          plan: Database["public"]["Enums"]["plan_id"]
          status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          establishment_id: string
          plan?: Database["public"]["Enums"]["plan_id"]
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Update: {
          establishment_id?: string
          plan?: Database["public"]["Enums"]["plan_id"]
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: true
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_passes: {
        Row: {
          card_id: string
          created_at: string
          external_id: string | null
          id: string
          provider: Database["public"]["Enums"]["wallet_provider"]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          external_id?: string | null
          id?: string
          provider: Database["public"]["Enums"]["wallet_provider"]
          status?: string
          updated_at?: string
        }
        Update: {
          card_id?: string
          created_at?: string
          external_id?: string | null
          id?: string
          provider?: Database["public"]["Enums"]["wallet_provider"]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_passes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "loyalty_cards"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _generate_card_code: { Args: Record<PropertyKey, never>; Returns: string }
      _issue_card: {
        Args: {
          p_customer: string
          p_program: Omit<
            Database["public"]["Tables"]["loyalty_programs"]["Row"],
            Database["public"]["Tables"]["loyalty_programs"]["ComputedFields"]
          >
        }
        Returns: string
      }
      _log_movement: {
        Args: {
          p_amount: number
          p_card: Omit<
            Database["public"]["Tables"]["loyalty_cards"]["Row"],
            Database["public"]["Tables"]["loyalty_cards"]["ComputedFields"]
          >
          p_note: string
          p_type: Database["public"]["Enums"]["movement_type"]
        }
        Returns: undefined
      }
      _require_admin: { Args: Record<PropertyKey, never>; Returns: string }
      _require_staff: {
        Args: { p_establishment: string; p_level?: number }
        Returns: {
          active: boolean
          address: string
          category: string
          created_at: string
          email: string
          id: string
          name: string
          owner_id: string
          owner_name: string
          phone: string
        }
        SetofOptions: {
          from: "*"
          to: "establishments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _uid: { Args: Record<PropertyKey, never>; Returns: string }
      add_staff: {
        Args: {
          p_email: string
          p_establishment: string
          p_role: Database["public"]["Enums"]["staff_role"]
        }
        Returns: string
      }
      add_stamp: { Args: { p_card: string; p_note?: string }; Returns: number }
      admin_set_customer_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: undefined
      }
      admin_set_establishment_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: undefined
      }
      admin_set_subscription: {
        Args: {
          p_id: string
          p_plan: Database["public"]["Enums"]["plan_id"]
          p_status: Database["public"]["Enums"]["subscription_status"]
        }
        Returns: undefined
      }
      claim_card: { Args: { p_code: string }; Returns: string }
      create_establishment: {
        Args: {
          p_address: string
          p_category: string
          p_email: string
          p_name: string
          p_owner_name: string
          p_phone: string
        }
        Returns: string
      }
      create_program: {
        Args: {
          p_description: string
          p_establishment: string
          p_name: string
          p_reward: string
          p_stamps_required: number
          p_theme: string
        }
        Returns: string
      }
      create_reward: {
        Args: { p_description: string; p_establishment: string; p_name: string }
        Returns: string
      }
      ensure_customer: {
        Args: { p_name: string; p_phone: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      issue_card: {
        Args: { p_customer: string; p_program: string }
        Returns: string
      }
      movement_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          establishment_id: string
          total: number
          type: Database["public"]["Enums"]["movement_type"]
        }[]
      }
      my_card_establishment_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      my_customer_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      my_staff_customer_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      my_staff_establishment_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      redeem_reward: { Args: { p_card: string }; Returns: string }
      register_customer_in_store: {
        Args: {
          p_email: string
          p_name: string
          p_phone: string
          p_program: string
        }
        Returns: string
      }
      register_device: {
        Args: {
          p_device_key: string
          p_label: string
          p_platform: Database["public"]["Enums"]["device_platform"]
          p_user_agent: string
        }
        Returns: string
      }
      remove_device: { Args: { p_id: string }; Returns: undefined }
      remove_stamp: {
        Args: { p_card: string; p_reason: string }
        Returns: number
      }
      set_program_active: {
        Args: { p_active: boolean; p_program: string }
        Returns: undefined
      }
      set_reward_active: {
        Args: { p_active: boolean; p_reward: string }
        Returns: undefined
      }
      set_staff_active: {
        Args: { p_active: boolean; p_staff: string }
        Returns: undefined
      }
      update_establishment: {
        Args: {
          p_address: string
          p_category: string
          p_email: string
          p_id: string
          p_name: string
          p_owner_name: string
          p_phone: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin"
      device_platform: "web" | "ios" | "android"
      movement_type:
        | "cartao_emitido"
        | "selo_adicionado"
        | "selo_removido"
        | "recompensa_resgatada"
      plan_id: "gratis" | "essencial" | "pro"
      staff_role: "owner" | "manager" | "attendant"
      subscription_status: "teste" | "ativa" | "atrasada" | "cancelada"
      wallet_provider: "apple_wallet" | "google_wallet"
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
    Enums: {
      app_role: ["admin"],
      device_platform: ["web", "ios", "android"],
      movement_type: [
        "cartao_emitido",
        "selo_adicionado",
        "selo_removido",
        "recompensa_resgatada",
      ],
      plan_id: ["gratis", "essencial", "pro"],
      staff_role: ["owner", "manager", "attendant"],
      subscription_status: ["teste", "ativa", "atrasada", "cancelada"],
      wallet_provider: ["apple_wallet", "google_wallet"],
    },
  },
} as const
