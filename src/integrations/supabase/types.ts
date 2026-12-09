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
      filament_brands: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          organization_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          organization_id: string
          website?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "filament_brands_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      filament_colors: {
        Row: {
          brand_id: string | null
          brand_reference: string | null
          created_at: string
          description: string | null
          hex: string | null
          id: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          brand_id?: string | null
          brand_reference?: string | null
          created_at?: string
          description?: string | null
          hex?: string | null
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          brand_id?: string | null
          brand_reference?: string | null
          created_at?: string
          description?: string | null
          hex?: string | null
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "filament_colors_brand_id_organization_id_fkey"
            columns: ["brand_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_brands"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "filament_colors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      filament_purchases: {
        Row: {
          created_at: string
          created_by: string
          filament_id: string
          id: string
          invoice_ref: string | null
          net_weight_g: number
          notes: string | null
          organization_id: string
          payable_id: string | null
          purchase_date: string
          spool_count: number
          supplier: string | null
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          filament_id: string
          id?: string
          invoice_ref?: string | null
          net_weight_g: number
          notes?: string | null
          organization_id: string
          payable_id?: string | null
          purchase_date: string
          spool_count: number
          supplier?: string | null
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          created_by?: string
          filament_id?: string
          id?: string
          invoice_ref?: string | null
          net_weight_g?: number
          notes?: string | null
          organization_id?: string
          payable_id?: string | null
          purchase_date?: string
          spool_count?: number
          supplier?: string | null
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "filament_purchases_filament_id_organization_id_fkey"
            columns: ["filament_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_stock"
            referencedColumns: ["filament_id", "organization_id"]
          },
          {
            foreignKeyName: "filament_purchases_filament_id_organization_id_fkey"
            columns: ["filament_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filaments"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "filament_purchases_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      filament_spools: {
        Row: {
          acquisition_cost: number
          available_g: number
          code: string
          cost_per_g: number | null
          created_at: string
          created_by: string
          filament_id: string
          id: string
          lot_number: string | null
          notes: string | null
          organization_id: string
          original_weight_g: number
          purchase_date: string
          purchase_id: string | null
          status: string
          supplier: string | null
        }
        ComputedFields: never
        Insert: {
          acquisition_cost: number
          available_g?: number
          code?: string
          cost_per_g?: never
          created_at?: string
          created_by?: string
          filament_id: string
          id?: string
          lot_number?: string | null
          notes?: string | null
          organization_id: string
          original_weight_g: number
          purchase_date: string
          purchase_id?: string | null
          status?: string
          supplier?: string | null
        }
        Update: {
          acquisition_cost?: number
          available_g?: number
          code?: string
          cost_per_g?: never
          created_at?: string
          created_by?: string
          filament_id?: string
          id?: string
          lot_number?: string | null
          notes?: string | null
          organization_id?: string
          original_weight_g?: number
          purchase_date?: string
          purchase_id?: string | null
          status?: string
          supplier?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "filament_spools_filament_id_organization_id_fkey"
            columns: ["filament_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_stock"
            referencedColumns: ["filament_id", "organization_id"]
          },
          {
            foreignKeyName: "filament_spools_filament_id_organization_id_fkey"
            columns: ["filament_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filaments"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "filament_spools_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "filament_spools_purchase_id_organization_id_fkey"
            columns: ["purchase_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_purchases"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      filament_types: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          notes: string | null
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          organization_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "filament_types_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      filaments: {
        Row: {
          active: boolean
          brand_id: string | null
          color_code: string | null
          color_id: string | null
          created_at: string
          default_spool_g: number | null
          description: string | null
          diameter_mm: number
          id: string
          image_path: string | null
          min_stock_g: number
          name: string
          organization_id: string
          type_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          brand_id?: string | null
          color_code?: string | null
          color_id?: string | null
          created_at?: string
          default_spool_g?: number | null
          description?: string | null
          diameter_mm?: number
          id?: string
          image_path?: string | null
          min_stock_g?: number
          name: string
          organization_id: string
          type_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          brand_id?: string | null
          color_code?: string | null
          color_id?: string | null
          created_at?: string
          default_spool_g?: number | null
          description?: string | null
          diameter_mm?: number
          id?: string
          image_path?: string | null
          min_stock_g?: number
          name?: string
          organization_id?: string
          type_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "filaments_brand_id_organization_id_fkey"
            columns: ["brand_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_brands"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "filaments_color_id_organization_id_fkey"
            columns: ["color_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_colors"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "filaments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "filaments_type_id_organization_id_fkey"
            columns: ["type_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_types"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          balance_after_g: number
          balance_before_g: number
          corrects_movement_id: string | null
          created_at: string
          created_by: string
          filament_id: string
          id: string
          kind: Database["public"]["Enums"]["movement_kind"]
          notes: string | null
          occurred_at: string
          organization_id: string
          quantity_g: number
          reason: string | null
          reference: string | null
          spool_id: string
        }
        ComputedFields: never
        Insert: {
          balance_after_g: number
          balance_before_g: number
          corrects_movement_id?: string | null
          created_at?: string
          created_by?: string
          filament_id: string
          id?: string
          kind: Database["public"]["Enums"]["movement_kind"]
          notes?: string | null
          occurred_at?: string
          organization_id: string
          quantity_g: number
          reason?: string | null
          reference?: string | null
          spool_id: string
        }
        Update: {
          balance_after_g?: number
          balance_before_g?: number
          corrects_movement_id?: string | null
          created_at?: string
          created_by?: string
          filament_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["movement_kind"]
          notes?: string | null
          occurred_at?: string
          organization_id?: string
          quantity_g?: number
          reason?: string | null
          reference?: string | null
          spool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_corrects_movement_id_fkey"
            columns: ["corrects_movement_id"]
            isOneToOne: false
            referencedRelation: "inventory_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_filament_id_organization_id_fkey"
            columns: ["filament_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_stock"
            referencedColumns: ["filament_id", "organization_id"]
          },
          {
            foreignKeyName: "inventory_movements_filament_id_organization_id_fkey"
            columns: ["filament_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filaments"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "inventory_movements_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_spool_id_organization_id_fkey"
            columns: ["spool_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "filament_spools"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_settings: {
        Row: {
          address: string | null
          cnpj: string | null
          currency: string
          date_format: string
          depreciation_hours: number | null
          depreciation_method: string
          depreciation_months: number | null
          email: string | null
          energy_rate_kwh: number | null
          logo_path: string | null
          loss_pct: number | null
          maintenance_reserve_pct: number | null
          organization_id: string
          phone: string | null
          profit_margin_pct: number | null
          service_pct: number | null
          time_unit: string
          timezone: string
          trade_name: string | null
          updated_at: string
          weight_unit: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          cnpj?: string | null
          currency?: string
          date_format?: string
          depreciation_hours?: number | null
          depreciation_method?: string
          depreciation_months?: number | null
          email?: string | null
          energy_rate_kwh?: number | null
          logo_path?: string | null
          loss_pct?: number | null
          maintenance_reserve_pct?: number | null
          organization_id: string
          phone?: string | null
          profit_margin_pct?: number | null
          service_pct?: number | null
          time_unit?: string
          timezone?: string
          trade_name?: string | null
          updated_at?: string
          weight_unit?: string
        }
        Update: {
          address?: string | null
          cnpj?: string | null
          currency?: string
          date_format?: string
          depreciation_hours?: number | null
          depreciation_method?: string
          depreciation_months?: number | null
          email?: string | null
          energy_rate_kwh?: number | null
          logo_path?: string | null
          loss_pct?: number | null
          maintenance_reserve_pct?: number | null
          organization_id?: string
          phone?: string | null
          profit_margin_pct?: number | null
          service_pct?: number | null
          time_unit?: string
          timezone?: string
          trade_name?: string | null
          updated_at?: string
          weight_unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      printer_cost_versions: {
        Row: {
          acquisition_value: number | null
          avg_kwh_per_hour: number | null
          change_reason: string | null
          created_at: string
          created_by: string
          effective_from: string
          energy_notes: string | null
          id: string
          lifetime_hours: number | null
          maintenance_reserve_per_hour: number | null
          organization_id: string
          printer_id: string
          rated_power_w: number | null
          residual_value: number | null
        }
        ComputedFields: never
        Insert: {
          acquisition_value?: number | null
          avg_kwh_per_hour?: number | null
          change_reason?: string | null
          created_at?: string
          created_by?: string
          effective_from?: string
          energy_notes?: string | null
          id?: string
          lifetime_hours?: number | null
          maintenance_reserve_per_hour?: number | null
          organization_id: string
          printer_id: string
          rated_power_w?: number | null
          residual_value?: number | null
        }
        Update: {
          acquisition_value?: number | null
          avg_kwh_per_hour?: number | null
          change_reason?: string | null
          created_at?: string
          created_by?: string
          effective_from?: string
          energy_notes?: string | null
          id?: string
          lifetime_hours?: number | null
          maintenance_reserve_per_hour?: number | null
          organization_id?: string
          printer_id?: string
          rated_power_w?: number | null
          residual_value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "printer_cost_versions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "printer_cost_versions_printer_id_organization_id_fkey"
            columns: ["printer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "printer_overview"
            referencedColumns: ["printer_id", "organization_id"]
          },
          {
            foreignKeyName: "printer_cost_versions_printer_id_organization_id_fkey"
            columns: ["printer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "printers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      printer_maintenance: {
        Row: {
          cost: number
          created_at: string
          created_by: string
          description: string
          hours_at: number | null
          id: string
          kind: Database["public"]["Enums"]["maintenance_kind"]
          next_due_hours: number | null
          next_due_on: string | null
          notes: string | null
          organization_id: string
          parts_replaced: string | null
          performed_on: string
          printer_id: string
        }
        ComputedFields: never
        Insert: {
          cost?: number
          created_at?: string
          created_by?: string
          description: string
          hours_at?: number | null
          id?: string
          kind: Database["public"]["Enums"]["maintenance_kind"]
          next_due_hours?: number | null
          next_due_on?: string | null
          notes?: string | null
          organization_id: string
          parts_replaced?: string | null
          performed_on: string
          printer_id: string
        }
        Update: {
          cost?: number
          created_at?: string
          created_by?: string
          description?: string
          hours_at?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["maintenance_kind"]
          next_due_hours?: number | null
          next_due_on?: string | null
          notes?: string | null
          organization_id?: string
          parts_replaced?: string | null
          performed_on?: string
          printer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "printer_maintenance_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "printer_maintenance_printer_id_organization_id_fkey"
            columns: ["printer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "printer_overview"
            referencedColumns: ["printer_id", "organization_id"]
          },
          {
            foreignKeyName: "printer_maintenance_printer_id_organization_id_fkey"
            columns: ["printer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "printers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      printer_operation_logs: {
        Row: {
          created_at: string
          created_by: string
          hours: number
          id: string
          kind: string
          logged_on: string
          notes: string | null
          organization_id: string
          printer_id: string
          production_run_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          hours: number
          id?: string
          kind?: string
          logged_on: string
          notes?: string | null
          organization_id: string
          printer_id: string
          production_run_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          hours?: number
          id?: string
          kind?: string
          logged_on?: string
          notes?: string | null
          organization_id?: string
          printer_id?: string
          production_run_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "printer_operation_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "printer_operation_logs_printer_id_organization_id_fkey"
            columns: ["printer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "printer_overview"
            referencedColumns: ["printer_id", "organization_id"]
          },
          {
            foreignKeyName: "printer_operation_logs_printer_id_organization_id_fkey"
            columns: ["printer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "printers"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      printers: {
        Row: {
          acquired_on: string | null
          brand: string
          created_at: string
          id: string
          image_path: string | null
          initial_hours: number
          integration_provider: string | null
          model: string
          name: string
          notes: string | null
          organization_id: string
          serial_number: string | null
          status: Database["public"]["Enums"]["printer_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acquired_on?: string | null
          brand: string
          created_at?: string
          id?: string
          image_path?: string | null
          initial_hours?: number
          integration_provider?: string | null
          model: string
          name: string
          notes?: string | null
          organization_id: string
          serial_number?: string | null
          status?: Database["public"]["Enums"]["printer_status"]
          updated_at?: string
        }
        Update: {
          acquired_on?: string | null
          brand?: string
          created_at?: string
          id?: string
          image_path?: string | null
          initial_hours?: number
          integration_provider?: string | null
          model?: string
          name?: string
          notes?: string | null
          organization_id?: string
          serial_number?: string | null
          status?: Database["public"]["Enums"]["printer_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "printers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      product_components: {
        Row: {
          created_at: string
          description: string | null
          est_weight_g: number | null
          id: string
          name: string
          notes: string | null
          organization_id: string
          position: number
          print_minutes: number | null
          printer_id: string | null
          printer_snapshot: Json | null
          quantity: number
          version_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          est_weight_g?: number | null
          id?: string
          name: string
          notes?: string | null
          organization_id: string
          position?: number
          print_minutes?: number | null
          printer_id?: string | null
          printer_snapshot?: Json | null
          quantity?: number
          version_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          est_weight_g?: number | null
          id?: string
          name?: string
          notes?: string | null
          organization_id?: string
          position?: number
          print_minutes?: number | null
          printer_id?: string | null
          printer_snapshot?: Json | null
          quantity?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_components_organization_id_printer_id_fkey"
            columns: ["organization_id", "printer_id"]
            isOneToOne: false
            referencedRelation: "printer_overview"
            referencedColumns: ["organization_id", "printer_id"]
          },
          {
            foreignKeyName: "product_components_organization_id_printer_id_fkey"
            columns: ["organization_id", "printer_id"]
            isOneToOne: false
            referencedRelation: "printers"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_components_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_version_summary"
            referencedColumns: ["organization_id", "version_id"]
          },
          {
            foreignKeyName: "product_components_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      product_extra_costs: {
        Row: {
          created_at: string
          description: string
          id: string
          kind: Database["public"]["Enums"]["extra_cost_kind"]
          labor_minutes: number | null
          notes: string | null
          organization_id: string
          quantity: number
          unit: string | null
          unit_cost: number | null
          version_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          kind: Database["public"]["Enums"]["extra_cost_kind"]
          labor_minutes?: number | null
          notes?: string | null
          organization_id: string
          quantity?: number
          unit?: string | null
          unit_cost?: number | null
          version_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          kind?: Database["public"]["Enums"]["extra_cost_kind"]
          labor_minutes?: number | null
          notes?: string | null
          organization_id?: string
          quantity?: number
          unit?: string | null
          unit_cost?: number | null
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_extra_costs_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_version_summary"
            referencedColumns: ["organization_id", "version_id"]
          },
          {
            foreignKeyName: "product_extra_costs_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      product_files: {
        Row: {
          component_id: string | null
          created_at: string
          description: string | null
          file_name: string
          format: string
          id: string
          is_gallery: boolean
          organization_id: string
          product_id: string
          removed_at: string | null
          removed_by: string | null
          size_bytes: number
          storage_path: string
          uploaded_by: string
          version_id: string | null
        }
        ComputedFields: never
        Insert: {
          component_id?: string | null
          created_at?: string
          description?: string | null
          file_name: string
          format: string
          id?: string
          is_gallery?: boolean
          organization_id: string
          product_id: string
          removed_at?: string | null
          removed_by?: string | null
          size_bytes: number
          storage_path: string
          uploaded_by?: string
          version_id?: string | null
        }
        Update: {
          component_id?: string | null
          created_at?: string
          description?: string | null
          file_name?: string
          format?: string
          id?: string
          is_gallery?: boolean
          organization_id?: string
          product_id?: string
          removed_at?: string | null
          removed_by?: string | null
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_files_organization_id_component_id_fkey"
            columns: ["organization_id", "component_id"]
            isOneToOne: false
            referencedRelation: "product_components"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_files_organization_id_product_id_fkey"
            columns: ["organization_id", "product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_files_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_version_summary"
            referencedColumns: ["organization_id", "version_id"]
          },
          {
            foreignKeyName: "product_files_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
      product_history: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          organization_id: string
          product_id: string
          version_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          organization_id: string
          product_id: string
          version_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          organization_id?: string
          product_id?: string
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_history_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      product_materials: {
        Row: {
          color_id: string | null
          component_id: string | null
          created_at: string
          filament_id: string
          id: string
          notes: string | null
          organization_id: string
          pieces: number | null
          quantity_g: number
          snapshot: NonNullable<Json>
          spool_id: string | null
          version_id: string
        }
        ComputedFields: never
        Insert: {
          color_id?: string | null
          component_id?: string | null
          created_at?: string
          filament_id: string
          id?: string
          notes?: string | null
          organization_id: string
          pieces?: number | null
          quantity_g: number
          snapshot?: NonNullable<Json>
          spool_id?: string | null
          version_id: string
        }
        Update: {
          color_id?: string | null
          component_id?: string | null
          created_at?: string
          filament_id?: string
          id?: string
          notes?: string | null
          organization_id?: string
          pieces?: number | null
          quantity_g?: number
          snapshot?: NonNullable<Json>
          spool_id?: string | null
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_materials_organization_id_color_id_fkey"
            columns: ["organization_id", "color_id"]
            isOneToOne: false
            referencedRelation: "filament_colors"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_materials_organization_id_filament_id_fkey"
            columns: ["organization_id", "filament_id"]
            isOneToOne: false
            referencedRelation: "filament_stock"
            referencedColumns: ["organization_id", "filament_id"]
          },
          {
            foreignKeyName: "product_materials_organization_id_filament_id_fkey"
            columns: ["organization_id", "filament_id"]
            isOneToOne: false
            referencedRelation: "filaments"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_materials_organization_id_spool_id_fkey"
            columns: ["organization_id", "spool_id"]
            isOneToOne: false
            referencedRelation: "filament_spools"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_materials_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_version_summary"
            referencedColumns: ["organization_id", "version_id"]
          },
          {
            foreignKeyName: "product_materials_organization_id_version_id_fkey"
            columns: ["organization_id", "version_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_materials_version_id_component_id_fkey"
            columns: ["version_id", "component_id"]
            isOneToOne: false
            referencedRelation: "product_components"
            referencedColumns: ["version_id", "id"]
          },
        ]
      }
      product_versions: {
        Row: {
          activated_at: string | null
          bed_temp_c: number | null
          change_description: string | null
          created_at: string
          created_by: string
          depth_mm: number | null
          est_weight_g: number | null
          height_mm: number | null
          id: string
          infill_pattern: string | null
          infill_pct: number | null
          layer_height_mm: number | null
          name: string
          notes: string | null
          nozzle_temp_c: number | null
          organization_id: string
          orientation: string | null
          parts_count: number | null
          print_minutes: number | null
          print_notes: string | null
          print_profile: string | null
          print_speed_mm_s: number | null
          printer_id: string | null
          printer_snapshot: Json | null
          product_id: string
          slicer: string | null
          source_version_id: string | null
          status: Database["public"]["Enums"]["version_status"]
          support_type: string | null
          supports_required: boolean | null
          tech_description: string | null
          tech_notes: string | null
          updated_at: string
          version_number: string
          walls: number | null
          width_mm: number | null
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          bed_temp_c?: number | null
          change_description?: string | null
          created_at?: string
          created_by?: string
          depth_mm?: number | null
          est_weight_g?: number | null
          height_mm?: number | null
          id?: string
          infill_pattern?: string | null
          infill_pct?: number | null
          layer_height_mm?: number | null
          name: string
          notes?: string | null
          nozzle_temp_c?: number | null
          organization_id: string
          orientation?: string | null
          parts_count?: number | null
          print_minutes?: number | null
          print_notes?: string | null
          print_profile?: string | null
          print_speed_mm_s?: number | null
          printer_id?: string | null
          printer_snapshot?: Json | null
          product_id: string
          slicer?: string | null
          source_version_id?: string | null
          status?: Database["public"]["Enums"]["version_status"]
          support_type?: string | null
          supports_required?: boolean | null
          tech_description?: string | null
          tech_notes?: string | null
          updated_at?: string
          version_number: string
          walls?: number | null
          width_mm?: number | null
        }
        Update: {
          activated_at?: string | null
          bed_temp_c?: number | null
          change_description?: string | null
          created_at?: string
          created_by?: string
          depth_mm?: number | null
          est_weight_g?: number | null
          height_mm?: number | null
          id?: string
          infill_pattern?: string | null
          infill_pct?: number | null
          layer_height_mm?: number | null
          name?: string
          notes?: string | null
          nozzle_temp_c?: number | null
          organization_id?: string
          orientation?: string | null
          parts_count?: number | null
          print_minutes?: number | null
          print_notes?: string | null
          print_profile?: string | null
          print_speed_mm_s?: number | null
          printer_id?: string | null
          printer_snapshot?: Json | null
          product_id?: string
          slicer?: string | null
          source_version_id?: string | null
          status?: Database["public"]["Enums"]["version_status"]
          support_type?: string | null
          supports_required?: boolean | null
          tech_description?: string | null
          tech_notes?: string | null
          updated_at?: string
          version_number?: string
          walls?: number | null
          width_mm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_versions_organization_id_printer_id_fkey"
            columns: ["organization_id", "printer_id"]
            isOneToOne: false
            referencedRelation: "printer_overview"
            referencedColumns: ["organization_id", "printer_id"]
          },
          {
            foreignKeyName: "product_versions_organization_id_printer_id_fkey"
            columns: ["organization_id", "printer_id"]
            isOneToOne: false
            referencedRelation: "printers"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_versions_organization_id_product_id_fkey"
            columns: ["organization_id", "product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "product_versions_source_version_id_fkey"
            columns: ["source_version_id"]
            isOneToOne: false
            referencedRelation: "product_version_summary"
            referencedColumns: ["version_id"]
          },
          {
            foreignKeyName: "product_versions_source_version_id_fkey"
            columns: ["source_version_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          created_by: string
          depth_mm: number | null
          description: string | null
          est_weight_g: number | null
          height_mm: number | null
          id: string
          image_path: string | null
          name: string
          organization_id: string
          sku: string
          status: Database["public"]["Enums"]["product_status"]
          updated_at: string
          updated_by: string
          width_mm: number | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          created_by?: string
          depth_mm?: number | null
          description?: string | null
          est_weight_g?: number | null
          height_mm?: number | null
          id?: string
          image_path?: string | null
          name: string
          organization_id: string
          sku: string
          status?: Database["public"]["Enums"]["product_status"]
          updated_at?: string
          updated_by?: string
          width_mm?: number | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          created_by?: string
          depth_mm?: number | null
          description?: string | null
          est_weight_g?: number | null
          height_mm?: number | null
          id?: string
          image_path?: string | null
          name?: string
          organization_id?: string
          sku?: string
          status?: Database["public"]["Enums"]["product_status"]
          updated_at?: string
          updated_by?: string
          width_mm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_organization_id_category_id_fkey"
            columns: ["organization_id", "category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "products_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      filament_stock: {
        Row: {
          available_g: number | null
          avg_cost_per_g: number | null
          filament_id: string | null
          organization_id: string | null
          spools_available: number | null
          spools_total: number | null
          stock_value: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "filaments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      printer_overview: {
        Row: {
          last_maintenance_on: string | null
          maintenance_cost: number | null
          next_maintenance_on: string | null
          organization_id: string | null
          printer_id: string | null
          total_hours: number | null
        }
        ComputedFields: never
        Insert: {
          last_maintenance_on?: never
          maintenance_cost?: never
          next_maintenance_on?: never
          organization_id?: string | null
          printer_id?: string | null
          total_hours?: never
        }
        Update: {
          last_maintenance_on?: never
          maintenance_cost?: never
          next_maintenance_on?: never
          organization_id?: string | null
          printer_id?: string | null
          total_hours?: never
        }
        Relationships: [
          {
            foreignKeyName: "printers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      product_version_summary: {
        Row: {
          components_count: number | null
          components_minutes: number | null
          components_weight_g: number | null
          materials_g: number | null
          organization_id: string | null
          pieces_total: number | null
          product_id: string | null
          version_id: string | null
        }
        ComputedFields: never
        Insert: {
          components_count?: never
          components_minutes?: never
          components_weight_g?: never
          materials_g?: never
          organization_id?: string | null
          pieces_total?: never
          product_id?: string | null
          version_id?: string | null
        }
        Update: {
          components_count?: never
          components_minutes?: never
          components_weight_g?: never
          materials_g?: never
          organization_id?: string | null
          pieces_total?: never
          product_id?: string | null
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_versions_organization_id_product_id_fkey"
            columns: ["organization_id", "product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["organization_id", "id"]
          },
        ]
      }
    }
    Functions: {
      activate_product_version: {
        Args: { _version: string }
        Returns: undefined
      }
      correct_movement: {
        Args: { _movement: string; _reason: string }
        Returns: string
      }
      create_organization: {
        Args: { _name: string; _slug: string }
        Returns: string
      }
      create_spool: {
        Args: {
          _available: number
          _cost: number
          _filament: string
          _lot?: string
          _notes?: string
          _original: number
          _purchase?: string
          _purchase_date: string
          _supplier?: string
        }
        Returns: string
      }
      duplicate_product: {
        Args: { _name: string; _product: string; _sku: string }
        Returns: string
      }
      duplicate_product_version: {
        Args: {
          _changes?: string
          _name: string
          _number: string
          _source: string
          _target_product?: string
        }
        Returns: string
      }
      has_org_role: {
        Args: {
          _org: string
          _roles: Database["public"]["Enums"]["org_role"][]
        }
        Returns: boolean
      }
      is_org_member: { Args: { _org: string }; Returns: boolean }
      norm_name: { Args: { t: string }; Returns: string }
      record_movement: {
        Args: {
          _corrects?: string
          _kind: Database["public"]["Enums"]["movement_kind"]
          _notes?: string
          _occurred_at?: string
          _qty: number
          _reason?: string
          _reference?: string
          _spool: string
        }
        Returns: string
      }
      register_purchase: {
        Args: {
          _count: number
          _filament: string
          _invoice?: string
          _lot?: string
          _net: number
          _notes?: string
          _purchase_date: string
          _supplier?: string
          _unit_price: number
        }
        Returns: string
      }
      save_printer: {
        Args: { _cost?: Json; _data: Json; _id: string; _org: string }
        Returns: string
      }
      shares_org: { Args: { _user: string }; Returns: boolean }
    }
    Enums: {
      extra_cost_kind:
        | "component"
        | "finishing"
        | "labor"
        | "packaging"
        | "other"
      maintenance_kind:
        | "preventive"
        | "corrective"
        | "part_replacement"
        | "cleaning"
        | "calibration"
        | "other"
      movement_kind:
        | "entry"
        | "consumption"
        | "loss"
        | "adjust_in"
        | "adjust_out"
      org_role: "owner" | "admin" | "member"
      printer_status: "available" | "operating" | "maintenance" | "inactive"
      product_status: "active" | "inactive" | "archived"
      version_status: "draft" | "active" | "obsolete"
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
      extra_cost_kind: [
        "component",
        "finishing",
        "labor",
        "packaging",
        "other",
      ],
      maintenance_kind: [
        "preventive",
        "corrective",
        "part_replacement",
        "cleaning",
        "calibration",
        "other",
      ],
      movement_kind: [
        "entry",
        "consumption",
        "loss",
        "adjust_in",
        "adjust_out",
      ],
      org_role: ["owner", "admin", "member"],
      printer_status: ["available", "operating", "maintenance", "inactive"],
      product_status: ["active", "inactive", "archived"],
      version_status: ["draft", "active", "obsolete"],
    },
  },
} as const
