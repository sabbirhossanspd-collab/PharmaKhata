export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      cashbook: {
        Row: {
          created_at: string;
          due: number;
          entry_date: string;
          expenses: number;
          id: string;
          note: string | null;
          sales: number;
          shop_id: string;
        };
        Insert: {
          created_at?: string;
          due?: number;
          entry_date: string;
          expenses?: number;
          id?: string;
          note?: string | null;
          sales?: number;
          shop_id: string;
        };
        Update: {
          created_at?: string;
          due?: number;
          entry_date?: string;
          expenses?: number;
          id?: string;
          note?: string | null;
          sales?: number;
          shop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cashbook_entries_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      medicines: {
        Row: {
          company: string | null;
          created_at: string;
          expiry_date: string;
          generic_name: string | null;
          id: string;
          last_sold_at: string;
          name: string;
          purchase_price: number;
          sell_price: number;
          shop_id: string;
          stock: number;
        };
        Insert: {
          company?: string | null;
          created_at?: string;
          expiry_date: string;
          generic_name?: string | null;
          id?: string;
          last_sold_at?: string;
          name: string;
          purchase_price?: number;
          sell_price?: number;
          shop_id: string;
          stock?: number;
        };
        Update: {
          company?: string | null;
          created_at?: string;
          expiry_date?: string;
          generic_name?: string | null;
          id?: string;
          last_sold_at?: string;
          name?: string;
          purchase_price?: number;
          sell_price?: number;
          shop_id?: string;
          stock?: number;
        };
        Relationships: [
          {
            foreignKeyName: "medicines_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_dues: {
        Row: {
          created_at: string;
          customer_name: string;
          id: string;
          note: string | null;
          phone: string | null;
          shop_id: string;
          total_due: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          customer_name: string;
          id?: string;
          note?: string | null;
          phone?: string | null;
          shop_id: string;
          total_due?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          customer_name?: string;
          id?: string;
          note?: string | null;
          phone?: string | null;
          shop_id?: string;
          total_due?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "customer_dues_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      expiry_returns: {
        Row: {
          created_at: string;
          credit_amount: number;
          id: string;
          medicine_name: string;
          qty: number;
          returned_date: string;
          shop_id: string;
          status: string;
          supplier_name: string;
        };
        Insert: {
          created_at?: string;
          credit_amount?: number;
          id?: string;
          medicine_name: string;
          qty?: number;
          returned_date?: string;
          shop_id: string;
          status?: string;
          supplier_name: string;
        };
        Update: {
          created_at?: string;
          credit_amount?: number;
          id?: string;
          medicine_name?: string;
          qty?: number;
          returned_date?: string;
          shop_id?: string;
          status?: string;
          supplier_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expiry_returns_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      short_list: {
        Row: {
          created_at: string;
          id: string;
          medicine_name: string;
          requested_count: number;
          shop_id: string;
          status: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          medicine_name: string;
          requested_count?: number;
          shop_id: string;
          status?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          medicine_name?: string;
          requested_count?: number;
          shop_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "short_list_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      supplier_bills: {
        Row: {
          created_at: string;
          due_date: string | null;
          id: string;
          mr_phone: string | null;
          note: string | null;
          paid_amount: number;
          shop_id: string;
          supplier_name: string;
          total_bill: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          due_date?: string | null;
          id?: string;
          mr_phone?: string | null;
          note?: string | null;
          paid_amount?: number;
          shop_id: string;
          supplier_name: string;
          total_bill?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          due_date?: string | null;
          id?: string;
          mr_phone?: string | null;
          note?: string | null;
          paid_amount?: number;
          shop_id?: string;
          supplier_name?: string;
          total_bill?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "supplier_bills_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      patients: {
        Row: {
          created_at: string;
          cycle_days: number;
          id: string;
          last_purchase_date: string;
          medicine_name: string;
          name: string;
          phone: string;
          shop_id: string;
        };
        Insert: {
          created_at?: string;
          cycle_days?: number;
          id?: string;
          last_purchase_date: string;
          medicine_name: string;
          name: string;
          phone: string;
          shop_id: string;
        };
        Update: {
          created_at?: string;
          cycle_days?: number;
          id?: string;
          last_purchase_date?: string;
          medicine_name?: string;
          name?: string;
          phone?: string;
          shop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "patients_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      payment_requests: {
        Row: {
          amount: number;
          created_at: string;
          currency: string;
          id: string;
          method: string;
          plan_name: string;
          sender_number: string;
          shop_id: string;
          status: string;
          trx_id: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          currency?: string;
          id?: string;
          method: string;
          plan_name: string;
          sender_number: string;
          shop_id: string;
          status?: string;
          trx_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          currency?: string;
          id?: string;
          method?: string;
          plan_name?: string;
          sender_number?: string;
          shop_id?: string;
          status?: string;
          trx_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payment_requests_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          role: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          comment: string;
          created_at: string;
          id: string;
          is_approved: boolean;
          location: string;
          rating: number;
          reviewer_name: string;
          shop_id: string | null;
          shop_name: string;
        };
        Insert: {
          comment: string;
          created_at?: string;
          id?: string;
          is_approved?: boolean;
          location?: string;
          rating?: number;
          reviewer_name: string;
          shop_id?: string | null;
          shop_name: string;
        };
        Update: {
          comment?: string;
          created_at?: string;
          id?: string;
          is_approved?: boolean;
          location?: string;
          rating?: number;
          reviewer_name?: string;
          shop_id?: string | null;
          shop_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      shops: {
        Row: {
          country: string;
          country_code: string;
          created_at: string;
          currency_symbol: string;
          id: string;
          is_active: boolean;
          language: string;
          owner_id: string;
          phone: string | null;
          plan_type: string;
          shop_name: string;
          subscription_end: string;
          updated_at: string;
        };
        Insert: {
          country?: string;
          country_code?: string;
          created_at?: string;
          currency_symbol?: string;
          id?: string;
          is_active?: boolean;
          language?: string;
          owner_id: string;
          phone?: string | null;
          plan_type?: string;
          shop_name?: string;
          subscription_end?: string;
          updated_at?: string;
        };
        Update: {
          country?: string;
          country_code?: string;
          created_at?: string;
          currency_symbol?: string;
          id?: string;
          is_active?: boolean;
          language?: string;
          owner_id?: string;
          phone?: string | null;
          plan_type?: string;
          shop_name?: string;
          subscription_end?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_visits: {
        Row: {
          created_at: string;
          device_type: string;
          id: string;
          page_path: string;
          referrer: string | null;
          session_id: string;
        };
        Insert: {
          created_at?: string;
          device_type: string;
          id?: string;
          page_path: string;
          referrer?: string | null;
          session_id: string;
        };
        Update: {
          created_at?: string;
          device_type?: string;
          id?: string;
          page_path?: string;
          referrer?: string | null;
          session_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
