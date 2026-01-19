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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      employees: {
        Row: {
          company: string
          created_at: string
          department: string
          email: string
          first_name: string
          home_phone: string | null
          id: string
          job_title: string
          last_name: string
          linkedin: string | null
          nfc_card_id: string | null
          phone: string
          photo_url: string | null
          referral_id: string | null
          scan_success_rate: number | null
          twitter: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          company: string
          created_at?: string
          department: string
          email: string
          first_name: string
          home_phone?: string | null
          id?: string
          job_title: string
          last_name: string
          linkedin?: string | null
          nfc_card_id?: string | null
          phone: string
          photo_url?: string | null
          referral_id?: string | null
          scan_success_rate?: number | null
          twitter?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          company?: string
          created_at?: string
          department?: string
          email?: string
          first_name?: string
          home_phone?: string | null
          id?: string
          job_title?: string
          last_name?: string
          linkedin?: string | null
          nfc_card_id?: string | null
          phone?: string
          photo_url?: string | null
          referral_id?: string | null
          scan_success_rate?: number | null
          twitter?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          employee_id: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          tap_id: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          employee_id?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          tap_id?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          employee_id?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          tap_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_tap_id_fkey"
            columns: ["tap_id"]
            isOneToOne: false
            referencedRelation: "nfc_taps"
            referencedColumns: ["id"]
          },
        ]
      }
      nfc_taps: {
        Row: {
          browser_name: string | null
          browser_version: string | null
          created_at: string
          device_info: string | null
          device_language: string | null
          employee_id: string | null
          id: string
          ip_address_anonymized: string | null
          location_lat: number | null
          location_lng: number | null
          os_name: string | null
          os_version: string | null
          referral_id: string
          retry_count: number | null
          scan_duration_ms: number | null
          screen_height: number | null
          screen_width: number | null
          source: string
          tag_capacity: number | null
          tag_manufacturer: string | null
          tag_technology: string | null
        }
        Insert: {
          browser_name?: string | null
          browser_version?: string | null
          created_at?: string
          device_info?: string | null
          device_language?: string | null
          employee_id?: string | null
          id?: string
          ip_address_anonymized?: string | null
          location_lat?: number | null
          location_lng?: number | null
          os_name?: string | null
          os_version?: string | null
          referral_id: string
          retry_count?: number | null
          scan_duration_ms?: number | null
          screen_height?: number | null
          screen_width?: number | null
          source?: string
          tag_capacity?: number | null
          tag_manufacturer?: string | null
          tag_technology?: string | null
        }
        Update: {
          browser_name?: string | null
          browser_version?: string | null
          created_at?: string
          device_info?: string | null
          device_language?: string | null
          employee_id?: string | null
          id?: string
          ip_address_anonymized?: string | null
          location_lat?: number | null
          location_lng?: number | null
          os_name?: string | null
          os_version?: string | null
          referral_id?: string
          retry_count?: number | null
          scan_duration_ms?: number | null
          screen_height?: number | null
          screen_width?: number | null
          source?: string
          tag_capacity?: number | null
          tag_manufacturer?: string | null
          tag_technology?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nfc_taps_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      offline_queue: {
        Row: {
          created_at: string
          device_id: string | null
          error_message: string | null
          id: string
          last_retry_at: string | null
          operation_type: string
          payload: Json
          retry_count: number
          status: string
        }
        Insert: {
          created_at?: string
          device_id?: string | null
          error_message?: string | null
          id?: string
          last_retry_at?: string | null
          operation_type: string
          payload: Json
          retry_count?: number
          status?: string
        }
        Update: {
          created_at?: string
          device_id?: string | null
          error_message?: string | null
          id?: string
          last_retry_at?: string | null
          operation_type?: string
          payload?: Json
          retry_count?: number
          status?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          company: string
          created_at: string
          customer_name: string
          email: string
          id: string
          phone: string
          price_per_card: number
          quantity: number
          status: string
          total_price: number
          updated_at: string
        }
        Insert: {
          company: string
          created_at?: string
          customer_name: string
          email: string
          id?: string
          phone: string
          price_per_card: number
          quantity: number
          status?: string
          total_price: number
          updated_at?: string
        }
        Update: {
          company?: string
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          phone?: string
          price_per_card?: number
          quantity?: number
          status?: string
          total_price?: number
          updated_at?: string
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
    Enums: {},
  },
} as const
