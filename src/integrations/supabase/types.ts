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
      account_balances: {
        Row: {
          available: number
          currency: string
          locked: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available?: number
          currency: string
          locked?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available?: number
          currency?: string
          locked?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          target: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id?: string
          target?: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          target?: string
        }
        Relationships: []
      }
      admin_balance_adjustments: {
        Row: {
          action: string
          actor_id: string
          adjustment_type: string
          amount: number
          balance_after: number
          created_at: string
          currency: string
          id: string
          payment_system: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          adjustment_type: string
          amount: number
          balance_after: number
          created_at?: string
          currency: string
          id: string
          payment_system: string
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          adjustment_type?: string
          amount?: number
          balance_after?: number
          created_at?: string
          currency?: string
          id?: string
          payment_system?: string
          user_id?: string
        }
        Relationships: []
      }
      deposits: {
        Row: {
          admin_reason: string | null
          amount: number
          currency: string
          id: string
          payment_method: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["deposit_status"]
          submitted_at: string
          transaction_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_reason?: string | null
          amount: number
          currency: string
          id?: string
          payment_method: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["deposit_status"]
          submitted_at?: string
          transaction_hash: string
          user_id: string
        }
        Update: {
          admin_reason?: string | null
          amount?: number
          currency?: string
          id?: string
          payment_method?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["deposit_status"]
          submitted_at?: string
          transaction_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          direction: Database["public"]["Enums"]["transaction_direction"]
          id: string
          kind: Database["public"]["Enums"]["financial_transaction_kind"]
          reference_id: string
          reference_label: string
          status: Database["public"]["Enums"]["financial_transaction_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          direction: Database["public"]["Enums"]["transaction_direction"]
          id?: string
          kind: Database["public"]["Enums"]["financial_transaction_kind"]
          reference_id: string
          reference_label?: string
          status?: Database["public"]["Enums"]["financial_transaction_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          direction?: Database["public"]["Enums"]["transaction_direction"]
          id?: string
          kind?: Database["public"]["Enums"]["financial_transaction_kind"]
          reference_id?: string
          reference_label?: string
          status?: Database["public"]["Enums"]["financial_transaction_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          referral_code: string | null
          status: Database["public"]["Enums"]["account_status"]
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          referral_code?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          username?: string
        }
        Update: {
          created_at?: string
          id?: string
          referral_code?: string | null
          status?: Database["public"]["Enums"]["account_status"]
          username?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          commission_amount: number
          commission_status: Database["public"]["Enums"]["referral_commission_status"]
          id: string
          referred_user_id: string
          referrer_id: string
          registered_at: string
          status: Database["public"]["Enums"]["referral_status"]
        }
        ComputedFields: never
        Insert: {
          commission_amount?: number
          commission_status?: Database["public"]["Enums"]["referral_commission_status"]
          id?: string
          referred_user_id: string
          referrer_id: string
          registered_at?: string
          status?: Database["public"]["Enums"]["referral_status"]
        }
        Update: {
          commission_amount?: number
          commission_status?: Database["public"]["Enums"]["referral_commission_status"]
          id?: string
          referred_user_id?: string
          referrer_id?: string
          registered_at?: string
          status?: Database["public"]["Enums"]["referral_status"]
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          author_id: string
          author_role: Database["public"]["Enums"]["support_message_author"]
          body: string
          created_at: string
          id: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_role: Database["public"]["Enums"]["support_message_author"]
          body: string
          created_at?: string
          id?: string
          ticket_id: string
        }
        Update: {
          author_id?: string
          author_role?: Database["public"]["Enums"]["support_message_author"]
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_summaries: {
        Row: {
          generated_at: string | null
          model: string
          status: string
          summary: string | null
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          generated_at?: string | null
          model?: string
          status?: string
          summary?: string | null
          ticket_id: string
        }
        Update: {
          generated_at?: string | null
          model?: string
          status?: string
          summary?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_summaries_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: true
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          closed_at: string | null
          created_at: string
          description: string
          id: string
          last_reply_at: string | null
          status: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          closed_at?: string | null
          created_at?: string
          description: string
          id?: string
          last_reply_at?: string | null
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          closed_at?: string | null
          created_at?: string
          description?: string
          id?: string
          last_reply_at?: string | null
          status?: Database["public"]["Enums"]["support_ticket_status"]
          subject?: string
          user_id?: string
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
      withdrawals: {
        Row: {
          admin_reason: string | null
          amount: number
          completed_at: string | null
          currency: string
          id: string
          payment_method: string
          payment_reference: string | null
          processed_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["withdrawal_status"]
          submitted_at: string
          user_id: string
          wallet_address: string
        }
        ComputedFields: never
        Insert: {
          admin_reason?: string | null
          amount: number
          completed_at?: string | null
          currency: string
          id?: string
          payment_method: string
          payment_reference?: string | null
          processed_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          submitted_at?: string
          user_id: string
          wallet_address: string
        }
        Update: {
          admin_reason?: string | null
          amount?: number
          completed_at?: string | null
          currency?: string
          id?: string
          payment_method?: string
          payment_reference?: string | null
          processed_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          submitted_at?: string
          user_id?: string
          wallet_address?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_access: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_apply_balance_adjustment: {
        Args: {
          _action: string
          _amount: string
          _payment_system: string
          _request_id: string
          _type: string
          _user_id: string
        }
        Returns: Json
      }
      admin_assert_account_action: { Args: { _user_id: string }; Returns: Json }
      admin_assign_ticket: {
        Args: { _assignee: string; _ticket_id: string }
        Returns: undefined
      }
      admin_complete_withdrawal: {
        Args: { _payment_reference: string; _withdrawal_id: string }
        Returns: undefined
      }
      admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_deposits: {
        Args: { _page?: number; _query?: string; _status?: string }
        Returns: Json
      }
      admin_directory: {
        Args: {
          _page?: number
          _query?: string
          _sort?: string
          _staff?: boolean
        }
        Returns: Json
      }
      admin_process_withdrawal: {
        Args: { _withdrawal_id: string }
        Returns: undefined
      }
      admin_record_access: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_referral_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_referrals: {
        Args: {
          _commission?: string
          _page?: number
          _query?: string
          _status?: string
        }
        Returns: Json
      }
      admin_reply_ticket: {
        Args: { _body: string; _ticket_id: string }
        Returns: undefined
      }
      admin_review_deposit: {
        Args: {
          _decision: Database["public"]["Enums"]["deposit_status"]
          _deposit_id: string
          _reason?: string
        }
        Returns: undefined
      }
      admin_review_withdrawal: {
        Args: {
          _decision: Database["public"]["Enums"]["withdrawal_status"]
          _reason?: string
          _withdrawal_id: string
        }
        Returns: undefined
      }
      admin_set_account_status: {
        Args: {
          _status: Database["public"]["Enums"]["account_status"]
          _user_id: string
        }
        Returns: undefined
      }
      admin_set_ticket_status: {
        Args: {
          _status: Database["public"]["Enums"]["support_ticket_status"]
          _ticket_id: string
        }
        Returns: undefined
      }
      admin_support_assignees: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_support_conversation: {
        Args: { _ticket_id: string }
        Returns: Json
      }
      admin_support_tickets: {
        Args: { _page?: number; _query?: string; _status?: string }
        Returns: Json
      }
      admin_transactions: {
        Args: {
          _from?: string
          _kind?: string
          _limit?: number
          _maximum?: number
          _minimum?: number
          _page?: number
          _query?: string
          _status?: string
          _to?: string
        }
        Returns: Json
      }
      admin_update_profile: {
        Args: { _user_id: string; _username: string }
        Returns: undefined
      }
      admin_user_details: { Args: { _user_id: string }; Returns: Json }
      admin_user_directory: {
        Args: {
          _page?: number
          _query?: string
          _sort?: string
          _status?: string
        }
        Returns: Json
      }
      admin_withdrawals: {
        Args: { _page?: number; _query?: string; _status?: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_account_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_finance_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_support_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      account_status: "active" | "suspended"
      app_role:
        | "super_admin"
        | "admin"
        | "finance_manager"
        | "support_manager"
        | "viewer"
      deposit_status: "pending" | "approved" | "rejected"
      financial_transaction_kind: "deposit" | "withdrawal" | "bonus" | "penalty"
      financial_transaction_status: "pending" | "completed" | "rejected"
      referral_commission_status: "none" | "pending" | "paid"
      referral_status: "active" | "inactive"
      support_message_author: "customer" | "admin"
      support_ticket_status: "open" | "pending" | "answered" | "closed"
      transaction_direction: "credit" | "debit"
      withdrawal_status:
        | "pending"
        | "approved"
        | "processing"
        | "completed"
        | "rejected"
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
      account_status: ["active", "suspended"],
      app_role: [
        "super_admin",
        "admin",
        "finance_manager",
        "support_manager",
        "viewer",
      ],
      deposit_status: ["pending", "approved", "rejected"],
      financial_transaction_kind: ["deposit", "withdrawal", "bonus", "penalty"],
      financial_transaction_status: ["pending", "completed", "rejected"],
      referral_commission_status: ["none", "pending", "paid"],
      referral_status: ["active", "inactive"],
      support_message_author: ["customer", "admin"],
      support_ticket_status: ["open", "pending", "answered", "closed"],
      transaction_direction: ["credit", "debit"],
      withdrawal_status: [
        "pending",
        "approved",
        "processing",
        "completed",
        "rejected",
      ],
    },
  },
} as const
