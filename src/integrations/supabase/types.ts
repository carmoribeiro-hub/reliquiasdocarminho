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
      categoria_campos: {
        Row: {
          ajuda: string | null
          categoria_slug: string
          chave: string
          created_at: string
          id: string
          obrigatorio: boolean
          opcoes: NonNullable<Json>
          ordem: number
          rotulo: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ajuda?: string | null
          categoria_slug: string
          chave: string
          created_at?: string
          id?: string
          obrigatorio?: boolean
          opcoes?: NonNullable<Json>
          ordem?: number
          rotulo: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          ajuda?: string | null
          categoria_slug?: string
          chave?: string
          created_at?: string
          id?: string
          obrigatorio?: boolean
          opcoes?: NonNullable<Json>
          ordem?: number
          rotulo?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      categorias: {
        Row: {
          created_at: string
          descricao: string | null
          imagem_url: string | null
          nome: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          imagem_url?: string | null
          nome: string
          slug: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          imagem_url?: string | null
          nome?: string
          slug?: string
        }
        Relationships: []
      }
      curiosidades: {
        Row: {
          ativo: boolean
          autor: string | null
          categoria: string | null
          conteudo: string | null
          created_at: string
          creditos: string | null
          destaque: boolean
          epoca: string | null
          fonte_nome: string | null
          fonte_url: string | null
          id: string
          imagem_url: string | null
          imagens: string[]
          ordem: number
          resumo: string | null
          slug: string
          titulo: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          autor?: string | null
          categoria?: string | null
          conteudo?: string | null
          created_at?: string
          creditos?: string | null
          destaque?: boolean
          epoca?: string | null
          fonte_nome?: string | null
          fonte_url?: string | null
          id?: string
          imagem_url?: string | null
          imagens?: string[]
          ordem?: number
          resumo?: string | null
          slug: string
          titulo: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          ativo?: boolean
          autor?: string | null
          categoria?: string | null
          conteudo?: string | null
          created_at?: string
          creditos?: string | null
          destaque?: boolean
          epoca?: string | null
          fonte_nome?: string | null
          fonte_url?: string | null
          id?: string
          imagem_url?: string | null
          imagens?: string[]
          ordem?: number
          resumo?: string | null
          slug?: string
          titulo?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      mensagens_contato: {
        Row: {
          created_at: string
          email: string
          id: string
          mensagem: string
          nome: string
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          mensagem: string
          nome: string
          telefone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          mensagem?: string
          nome?: string
          telefone?: string | null
        }
        Relationships: []
      }
      pedidos: {
        Row: {
          cep: string | null
          cidade: string | null
          created_at: string
          email: string | null
          estado: string | null
          id: string
          instagram: string | null
          nome: string
          produto_id: string | null
          produto_titulo: string
          status: string
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          cep?: string | null
          cidade?: string | null
          created_at?: string
          email?: string | null
          estado?: string | null
          id?: string
          instagram?: string | null
          nome: string
          produto_id?: string | null
          produto_titulo: string
          status?: string
          telefone?: string | null
        }
        Update: {
          cep?: string | null
          cidade?: string | null
          created_at?: string
          email?: string | null
          estado?: string | null
          id?: string
          instagram?: string | null
          nome?: string
          produto_id?: string | null
          produto_titulo?: string
          status?: string
          telefone?: string | null
        }
        Relationships: []
      }
      produtos: {
        Row: {
          a_venda: boolean
          ano: string | null
          categoria_slug: string
          created_at: string
          curiosidade: string | null
          descricao: string | null
          destaque: boolean
          detalhes: NonNullable<Json>
          estado: string | null
          fabricante: string | null
          id: string
          imagem_url: string | null
          imagens: string[]
          imagens_antes: string[]
          link_mercado_livre: string | null
          link_shopee: string | null
          preco: number | null
          raridade: string | null
          titulo: string
          updated_at: string
          vendido: boolean
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          a_venda?: boolean
          ano?: string | null
          categoria_slug: string
          created_at?: string
          curiosidade?: string | null
          descricao?: string | null
          destaque?: boolean
          detalhes?: NonNullable<Json>
          estado?: string | null
          fabricante?: string | null
          id?: string
          imagem_url?: string | null
          imagens?: string[]
          imagens_antes?: string[]
          link_mercado_livre?: string | null
          link_shopee?: string | null
          preco?: number | null
          raridade?: string | null
          titulo: string
          updated_at?: string
          vendido?: boolean
          video_url?: string | null
        }
        Update: {
          a_venda?: boolean
          ano?: string | null
          categoria_slug?: string
          created_at?: string
          curiosidade?: string | null
          descricao?: string | null
          destaque?: boolean
          detalhes?: NonNullable<Json>
          estado?: string | null
          fabricante?: string | null
          id?: string
          imagem_url?: string | null
          imagens?: string[]
          imagens_antes?: string[]
          link_mercado_livre?: string | null
          link_shopee?: string | null
          preco?: number | null
          raridade?: string | null
          titulo?: string
          updated_at?: string
          vendido?: boolean
          video_url?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_exists: { Args: Record<PropertyKey, never>; Returns: boolean }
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
