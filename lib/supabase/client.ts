import { createBrowserClient } from "@supabase/ssr"

// Check if Supabase environment variables are available
export const isSupabaseConfigured =
  typeof process.env.NEXT_PUBLIC_SUPABASE_URL === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
  typeof process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0

export const createClient = () => {
  if (!isSupabaseConfigured) {
    console.warn("Supabase environment variables are not configured")
    return {
      from: (table: string) => ({
        select: (columns?: string) => ({
          eq: (column: string, value: any) => ({
            order: (column: string, options?: any) => ({
              data: [],
              error: null,
            }),
            single: () => ({ data: null, error: null }),
            data: [],
            error: null,
          }),
          order: (column: string, options?: any) => ({
            data: [],
            error: null,
          }),
          data: [],
          error: null,
        }),
        insert: (data: any) => ({
          select: (columns?: string) => ({
            single: () => ({ data: null, error: null }),
            data: [],
            error: null,
          }),
          data: [],
          error: null,
        }),
        update: (data: any) => ({
          eq: (column: string, value: any) => ({
            data: [],
            error: null,
          }),
          data: [],
          error: null,
        }),
        delete: () => ({
          eq: (column: string, value: any) => ({
            data: [],
            error: null,
          }),
        }),
      }),
    } as any
  }

  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}
