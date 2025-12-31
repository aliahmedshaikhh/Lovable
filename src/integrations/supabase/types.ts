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
      access_logs: {
        Row: {
          accessor_email: string | null
          accessor_id: string | null
          action: string
          created_at: string
          expires_at: string | null
          id: string
          permission: Database["public"]["Enums"]["permission_type"] | null
          record_id: string | null
          revoked: boolean | null
          user_id: string
        }
        Insert: {
          accessor_email?: string | null
          accessor_id?: string | null
          action: string
          created_at?: string
          expires_at?: string | null
          id?: string
          permission?: Database["public"]["Enums"]["permission_type"] | null
          record_id?: string | null
          revoked?: boolean | null
          user_id: string
        }
        Update: {
          accessor_email?: string | null
          accessor_id?: string | null
          action?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          permission?: Database["public"]["Enums"]["permission_type"] | null
          record_id?: string | null
          revoked?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_logs_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_logs: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      data_requests: {
        Row: {
          created_at: string
          expires_at: string | null
          hospital_user_id: string
          id: string
          patient_user_id: string
          permission: Database["public"]["Enums"]["permission_type"]
          reason: string
          record_id: string | null
          responded_at: string | null
          status: Database["public"]["Enums"]["request_status"]
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          hospital_user_id: string
          id?: string
          patient_user_id: string
          permission?: Database["public"]["Enums"]["permission_type"]
          reason: string
          record_id?: string | null
          responded_at?: string | null
          status?: Database["public"]["Enums"]["request_status"]
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          hospital_user_id?: string
          id?: string
          patient_user_id?: string
          permission?: Database["public"]["Enums"]["permission_type"]
          reason?: string
          record_id?: string | null
          responded_at?: string | null
          status?: Database["public"]["Enums"]["request_status"]
        }
        Relationships: [
          {
            foreignKeyName: "data_requests_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      family_members: {
        Row: {
          allergies: string[] | null
          blood_type: string | null
          created_at: string
          date_of_birth: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          full_name: string
          gender: string | null
          id: string
          relationship: string
          updated_at: string
          user_id: string
        }
        Insert: {
          allergies?: string[] | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          full_name: string
          gender?: string | null
          id?: string
          relationship: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allergies?: string[] | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          relationship?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      health_alerts: {
        Row: {
          alert_type: string
          created_at: string
          description: string | null
          detected_at: string
          id: string
          metric_name: string | null
          metric_value: string | null
          record_id: string | null
          resolved_at: string | null
          status: string
          title: string
          user_id: string
        }
        Insert: {
          alert_type?: string
          created_at?: string
          description?: string | null
          detected_at?: string
          id?: string
          metric_name?: string | null
          metric_value?: string | null
          record_id?: string | null
          resolved_at?: string | null
          status?: string
          title: string
          user_id: string
        }
        Update: {
          alert_type?: string
          created_at?: string
          description?: string | null
          detected_at?: string
          id?: string
          metric_name?: string | null
          metric_value?: string | null
          record_id?: string | null
          resolved_at?: string | null
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_alerts_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      health_metrics: {
        Row: {
          created_at: string
          id: string
          metric_name: string
          metric_value: number
          record_id: string | null
          recorded_at: string
          status: string | null
          unit: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          metric_name: string
          metric_value: number
          record_id?: string | null
          recorded_at?: string
          status?: string | null
          unit: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metric_name?: string
          metric_value?: number
          record_id?: string | null
          recorded_at?: string
          status?: string | null
          unit?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_metrics_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_profiles: {
        Row: {
          address: string | null
          approval_status: Database["public"]["Enums"]["approval_status"]
          approved_at: string | null
          approved_by: string | null
          city: string | null
          country: string | null
          created_at: string
          departments: string[] | null
          description: string | null
          email: string | null
          hospital_name: string
          id: string
          logo_url: string | null
          phone: string | null
          registration_number: string | null
          rejection_reason: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          address?: string | null
          approval_status?: Database["public"]["Enums"]["approval_status"]
          approved_at?: string | null
          approved_by?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          departments?: string[] | null
          description?: string | null
          email?: string | null
          hospital_name: string
          id?: string
          logo_url?: string | null
          phone?: string | null
          registration_number?: string | null
          rejection_reason?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          address?: string | null
          approval_status?: Database["public"]["Enums"]["approval_status"]
          approved_at?: string | null
          approved_by?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          departments?: string[] | null
          description?: string | null
          email?: string | null
          hospital_name?: string
          id?: string
          logo_url?: string | null
          phone?: string | null
          registration_number?: string | null
          rejection_reason?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      insurance_audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          organization_id: string
          patient_user_id: string | null
          target_id: string | null
          target_type: string
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          organization_id: string
          patient_user_id?: string | null
          target_id?: string | null
          target_type: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          organization_id?: string
          patient_user_id?: string | null
          target_id?: string | null
          target_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "insurance_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_claims: {
        Row: {
          claim_amount: number | null
          created_at: string
          decision_reason: string | null
          description: string | null
          id: string
          organization_id: string | null
          patient_user_id: string | null
          policy_id: string | null
          policy_number: string
          provider_name: string
          related_record_ids: string[] | null
          resolved_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          claim_amount?: number | null
          created_at?: string
          decision_reason?: string | null
          description?: string | null
          id?: string
          organization_id?: string | null
          patient_user_id?: string | null
          policy_id?: string | null
          policy_number: string
          provider_name: string
          related_record_ids?: string[] | null
          resolved_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          claim_amount?: number | null
          created_at?: string
          decision_reason?: string | null
          description?: string | null
          id?: string
          organization_id?: string | null
          patient_user_id?: string | null
          policy_id?: string | null
          policy_number?: string
          provider_name?: string
          related_record_ids?: string[] | null
          resolved_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_claims_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "insurance_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_data_requests: {
        Row: {
          claim_id: string | null
          created_at: string
          expires_at: string
          id: string
          organization_id: string
          patient_user_id: string
          purpose: string
          requested_data_scope: string[]
          requester_user_id: string
          responded_at: string | null
          status: string
          time_range_end: string | null
          time_range_start: string | null
        }
        Insert: {
          claim_id?: string | null
          created_at?: string
          expires_at: string
          id?: string
          organization_id: string
          patient_user_id: string
          purpose: string
          requested_data_scope: string[]
          requester_user_id: string
          responded_at?: string | null
          status?: string
          time_range_end?: string | null
          time_range_start?: string | null
        }
        Update: {
          claim_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          organization_id?: string
          patient_user_id?: string
          purpose?: string
          requested_data_scope?: string[]
          requester_user_id?: string
          responded_at?: string | null
          status?: string
          time_range_end?: string | null
          time_range_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_data_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "insurance_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_organizations: {
        Row: {
          address: string | null
          approved_at: string | null
          approved_by: string | null
          compliance_status: string
          country: string
          created_at: string
          email: string | null
          id: string
          jurisdiction: string | null
          logo_url: string | null
          organization_name: string
          phone: string | null
          registration_number: string
          rejection_reason: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          approved_at?: string | null
          approved_by?: string | null
          compliance_status?: string
          country: string
          created_at?: string
          email?: string | null
          id?: string
          jurisdiction?: string | null
          logo_url?: string | null
          organization_name: string
          phone?: string | null
          registration_number: string
          rejection_reason?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          approved_at?: string | null
          approved_by?: string | null
          compliance_status?: string
          country?: string
          created_at?: string
          email?: string | null
          id?: string
          jurisdiction?: string | null
          logo_url?: string | null
          organization_name?: string
          phone?: string | null
          registration_number?: string
          rejection_reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      insurance_users: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          insurance_role: Database["public"]["Enums"]["insurance_role"]
          organization_id: string
          updated_at: string
          user_id: string
          verification_status: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          insurance_role?: Database["public"]["Enums"]["insurance_role"]
          organization_id: string
          updated_at?: string
          user_id: string
          verification_status?: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          insurance_role?: Database["public"]["Enums"]["insurance_role"]
          organization_id?: string
          updated_at?: string
          user_id?: string
          verification_status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "insurance_users_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "insurance_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      medical_records: {
        Row: {
          ai_summary: string | null
          blockchain_hash: string | null
          created_at: string
          description: string | null
          family_member_id: string | null
          file_name: string | null
          file_size: number | null
          file_url: string | null
          id: string
          metadata: Json | null
          record_type: Database["public"]["Enums"]["record_type"]
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_summary?: string | null
          blockchain_hash?: string | null
          created_at?: string
          description?: string | null
          family_member_id?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          metadata?: Json | null
          record_type?: Database["public"]["Enums"]["record_type"]
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          blockchain_hash?: string | null
          created_at?: string
          description?: string | null
          family_member_id?: string | null
          file_name?: string | null
          file_size?: number | null
          file_url?: string | null
          id?: string
          metadata?: Json | null
          record_type?: Database["public"]["Enums"]["record_type"]
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "medical_records_family_member_id_fkey"
            columns: ["family_member_id"]
            isOneToOne: false
            referencedRelation: "family_members"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_insurance_consents: {
        Row: {
          allow_file_access: boolean
          claim_id: string | null
          created_at: string
          data_scope: string[]
          expires_at: string
          id: string
          organization_id: string
          patient_user_id: string
          purpose: string
          responded_at: string | null
          revoked_at: string | null
          status: string
        }
        Insert: {
          allow_file_access?: boolean
          claim_id?: string | null
          created_at?: string
          data_scope?: string[]
          expires_at: string
          id?: string
          organization_id: string
          patient_user_id: string
          purpose: string
          responded_at?: string | null
          revoked_at?: string | null
          status?: string
        }
        Update: {
          allow_file_access?: boolean
          claim_id?: string | null
          created_at?: string
          data_scope?: string[]
          expires_at?: string
          id?: string
          organization_id?: string
          patient_user_id?: string
          purpose?: string
          responded_at?: string | null
          revoked_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_insurance_consents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "insurance_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_physician_shares: {
        Row: {
          id: string
          patient_user_id: string
          physician_user_id: string
          record_id: string | null
          revoked_at: string | null
          shared_at: string
          status: string
        }
        Insert: {
          id?: string
          patient_user_id: string
          physician_user_id: string
          record_id?: string | null
          revoked_at?: string | null
          shared_at?: string
          status?: string
        }
        Update: {
          id?: string
          patient_user_id?: string
          physician_user_id?: string
          record_id?: string | null
          revoked_at?: string | null
          shared_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_physician_shares_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      physician_audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          physician_user_id: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          physician_user_id: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          physician_user_id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      physician_comments: {
        Row: {
          comment: string
          created_at: string
          doctor_name: string
          id: string
          is_professional_comment: boolean | null
          physician_designation: string | null
          record_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          comment: string
          created_at?: string
          doctor_name: string
          id?: string
          is_professional_comment?: boolean | null
          physician_designation?: string | null
          record_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          doctor_name?: string
          id?: string
          is_professional_comment?: boolean | null
          physician_designation?: string | null
          record_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "physician_comments_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "medical_records"
            referencedColumns: ["id"]
          },
        ]
      }
      physician_profiles: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          designation: string
          email: string
          full_name: string
          id: string
          jurisdiction: string
          license_number: string
          phone: string | null
          photo_url: string | null
          rejection_reason: string | null
          updated_at: string
          user_id: string
          verification_status: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          designation: string
          email: string
          full_name: string
          id?: string
          jurisdiction: string
          license_number: string
          phone?: string | null
          photo_url?: string | null
          rejection_reason?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          designation?: string
          email?: string
          full_name?: string
          id?: string
          jurisdiction?: string
          license_number?: string
          phone?: string | null
          photo_url?: string | null
          rejection_reason?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          allergies: string[] | null
          avatar_url: string | null
          blood_type: string | null
          created_at: string
          date_of_birth: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          full_name: string | null
          gender: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          allergies?: string[] | null
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          full_name?: string | null
          gender?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allergies?: string[] | null
          avatar_url?: string | null
          blood_type?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          full_name?: string | null
          gender?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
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
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
      get_insurance_org_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_verified_insurance_user: {
        Args: { _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "patient" | "hospital" | "admin" | "physician" | "insurance"
      approval_status: "pending" | "approved" | "rejected"
      insurance_role:
        | "claims_officer"
        | "medical_reviewer"
        | "finance"
        | "admin"
      permission_type: "view" | "download" | "edit"
      record_type: "lab" | "imaging" | "prescription" | "notes" | "other"
      request_status: "pending" | "approved" | "rejected" | "expired"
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
      app_role: ["patient", "hospital", "admin", "physician", "insurance"],
      approval_status: ["pending", "approved", "rejected"],
      insurance_role: [
        "claims_officer",
        "medical_reviewer",
        "finance",
        "admin",
      ],
      permission_type: ["view", "download", "edit"],
      record_type: ["lab", "imaging", "prescription", "notes", "other"],
      request_status: ["pending", "approved", "rejected", "expired"],
    },
  },
} as const
