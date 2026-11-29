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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          active: boolean
          catalog: string
          created_at: string
          id: string
          kind: string
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          catalog: string
          created_at?: string
          id?: string
          kind?: string
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          catalog?: string
          created_at?: string
          id?: string
          kind?: string
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      certifications: {
        Row: {
          description: string | null
          id: string
          name: string
          sort_order: number
          visible: boolean
        }
        Insert: {
          description?: string | null
          id?: string
          name: string
          sort_order?: number
          visible?: boolean
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          sort_order?: number
          visible?: boolean
        }
        Relationships: []
      }
      dealer_applications: {
        Row: {
          additional_info: string | null
          business_address: string
          city: string
          company_name: string
          created_at: string
          email: string
          email_error: string | null
          email_status: string
          full_name: string
          id: string
          notes: string | null
          other_city: string | null
          phone: string
          ref: string
          status: string
        }
        Insert: {
          additional_info?: string | null
          business_address: string
          city: string
          company_name: string
          created_at?: string
          email: string
          email_error?: string | null
          email_status?: string
          full_name: string
          id?: string
          notes?: string | null
          other_city?: string | null
          phone: string
          ref: string
          status?: string
        }
        Update: {
          additional_info?: string | null
          business_address?: string
          city?: string
          company_name?: string
          created_at?: string
          email?: string
          email_error?: string | null
          email_status?: string
          full_name?: string
          id?: string
          notes?: string | null
          other_city?: string | null
          phone?: string
          ref?: string
          status?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          application: string | null
          company: string | null
          created_at: string
          email: string
          email_error: string | null
          email_status: string
          enquiry_type: string
          full_name: string
          id: string
          kind: string
          message: string
          notes: string | null
          phone: string
          project_location: string | null
          ref: string
          status: string
        }
        Insert: {
          application?: string | null
          company?: string | null
          created_at?: string
          email: string
          email_error?: string | null
          email_status?: string
          enquiry_type: string
          full_name: string
          id?: string
          kind: string
          message: string
          notes?: string | null
          phone: string
          project_location?: string | null
          ref: string
          status?: string
        }
        Update: {
          application?: string | null
          company?: string | null
          created_at?: string
          email?: string
          email_error?: string | null
          email_status?: string
          enquiry_type?: string
          full_name?: string
          id?: string
          kind?: string
          message?: string
          notes?: string | null
          phone?: string
          project_location?: string | null
          ref?: string
          status?: string
        }
        Relationships: []
      }
      enquiry_items: {
        Row: {
          catalog: string | null
          enquiry_id: string
          id: string
          product_id: string | null
          product_name: string
          quantity: number
          sku: string | null
          unit: string
        }
        Insert: {
          catalog?: string | null
          enquiry_id: string
          id?: string
          product_id?: string | null
          product_name: string
          quantity: number
          sku?: string | null
          unit: string
        }
        Update: {
          catalog?: string | null
          enquiry_id?: string
          id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          sku?: string | null
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_items_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enquiry_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiry_types: {
        Row: {
          active: boolean
          form: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          form: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          form?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      leaders: {
        Row: {
          bio: string | null
          id: string
          name: string
          photo_url: string | null
          published: boolean
          role: string
          sort_order: number
        }
        Insert: {
          bio?: string | null
          id?: string
          name: string
          photo_url?: string | null
          published?: boolean
          role: string
          sort_order?: number
        }
        Update: {
          bio?: string | null
          id?: string
          name?: string
          photo_url?: string | null
          published?: boolean
          role?: string
          sort_order?: number
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          category_id: string
          product_id: string
        }
        Insert: {
          category_id: string
          product_id: string
        }
        Update: {
          category_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          catalog: string
          collection: string | null
          color: string | null
          created_at: string
          currency: string
          description: string | null
          dimensions: string | null
          documents: Json
          featured: boolean
          featured_order: number
          finish: string | null
          id: string
          images: string[]
          is_sample: boolean
          material: string | null
          materials: string | null
          name: string
          needs_review: boolean
          price: number | null
          price_mode: string
          price_unit: string | null
          related: string[]
          seo_description: string | null
          seo_title: string | null
          sizes: string[]
          sku: string | null
          slug: string
          specs: Json
          status: string
          style: string | null
          suitability: string | null
          tags: string[]
          units: string[]
          updated_at: string
          upholstery: string | null
        }
        Insert: {
          brand?: string | null
          catalog: string
          collection?: string | null
          color?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          dimensions?: string | null
          documents?: Json
          featured?: boolean
          featured_order?: number
          finish?: string | null
          id?: string
          images?: string[]
          is_sample?: boolean
          material?: string | null
          materials?: string | null
          name: string
          needs_review?: boolean
          price?: number | null
          price_mode?: string
          price_unit?: string | null
          related?: string[]
          seo_description?: string | null
          seo_title?: string | null
          sizes?: string[]
          sku?: string | null
          slug: string
          specs?: Json
          status?: string
          style?: string | null
          suitability?: string | null
          tags?: string[]
          units?: string[]
          updated_at?: string
          upholstery?: string | null
        }
        Update: {
          brand?: string | null
          catalog?: string
          collection?: string | null
          color?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          dimensions?: string | null
          documents?: Json
          featured?: boolean
          featured_order?: number
          finish?: string | null
          id?: string
          images?: string[]
          is_sample?: boolean
          material?: string | null
          materials?: string | null
          name?: string
          needs_review?: boolean
          price?: number | null
          price_mode?: string
          price_unit?: string | null
          related?: string[]
          seo_description?: string | null
          seo_title?: string | null
          sizes?: string[]
          sku?: string | null
          slug?: string
          specs?: Json
          status?: string
          style?: string | null
          suitability?: string | null
          tags?: string[]
          units?: string[]
          updated_at?: string
          upholstery?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          description: string
          display_order: number
          id: string
          image: string
          location: string
          published: boolean
          sector: string
          title: string
        }
        Insert: {
          description?: string
          display_order?: number
          id?: string
          image?: string
          location?: string
          published?: boolean
          sector?: string
          title?: string
        }
        Update: {
          description?: string
          display_order?: number
          id?: string
          image?: string
          location?: string
          published?: boolean
          sector?: string
          title?: string
        }
        Relationships: []
      }
      showrooms: {
        Row: {
          address: string | null
          area: string | null
          city: string
          created_at: string
          hours: string | null
          id: string
          phone: string | null
          sort_order: number
          status: string
        }
        Insert: {
          address?: string | null
          area?: string | null
          city: string
          created_at?: string
          hours?: string | null
          id?: string
          phone?: string | null
          sort_order?: number
          status?: string
        }
        Update: {
          address?: string | null
          area?: string | null
          city?: string
          created_at?: string
          hours?: string | null
          id?: string
          phone?: string | null
          sort_order?: number
          status?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          value: Json
        }
        Insert: {
          key: string
          value: Json
        }
        Update: {
          key?: string
          value?: Json
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_exists: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
