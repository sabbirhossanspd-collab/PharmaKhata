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
      cashbook_entries: {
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
          id: string;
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
          id?: string;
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
          id?: string;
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
      reviews: {
        Row: {
          comment: string;
          created_at: string;
          id: string;
          is_approved: boolean;
          pharmacy_name: string;
          rating: number;
          reviewer_name: string;
        };
        Insert: {
          comment: string;
          created_at?: string;
          id?: string;
          is_approved?: boolean;
          pharmacy_name: string;
          rating?: number;
          reviewer_name: string;
        };
        Update: {
          comment?: string;
          created_at?: string;
          id?: string;
          is_approved?: boolean;
          pharmacy_name?: string;
          rating?: number;
          reviewer_name?: string;
        };
        Relationships: [];
      };
      shops: {
        Row: {
          created_at: string;
          currency: string;
          id: string;
          is_active: boolean;
          name: string;
          owner_id: string;
          owner_name: string | null;
          phone: string | null;
          subscription_end: string;
          updated_at: string;
          whatsapp_country_code: string;
        };
        Insert: {
          created_at?: string;
          currency?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          owner_id: string;
          owner_name?: string | null;
          phone?: string | null;
          subscription_end?: string;
          updated_at?: string;
          whatsapp_country_code?: string;
        };
        Update: {
          created_at?: string;
          currency?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          owner_id?: string;
          owner_name?: string | null;
          phone?: string | null;
          subscription_end?: string;
          updated_at?: string;
          whatsapp_country_code?: string;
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
