"use server";

import { CreateSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// Insert into given table with payload. Relavidates given path.
export async function supabaseInsert(
  table: string,
  payload: any,
  path: string,
) {
  const supabase = await CreateSupabaseServerClient();

  const { error } = await supabase.from(table).insert(payload);

  if (error) return { success: false, error: error.message };

  // Refreshes UI/Cache
  revalidatePath(path);
  return { success: true };
}

// Update a record given ID, table, and payload. Relavidates given path.
export async function supabaseUpdate(
  table: string,
  id_field: string,
  id: string,
  payload: any,
  path: string,
) {
  const supabase = await CreateSupabaseServerClient();

  const { error } = await supabase.from(table).update(payload).eq(id_field, id);

  if (error) return { success: false, error: error.message };

  // Refreshes UI/Cache
  revalidatePath(path);
  return { success: true };
}

// Delete a record given ID table with payload. Relavidates given path.
export async function supabaseDelete(
  table: string,
  id_field: string,
  id: string,
  path: string,
) {
  const supabase = await CreateSupabaseServerClient();

  const { error } = await supabase.from(table).delete().eq(id_field, id);

  if (error) return { success: false, error: error.message };

  // Refreshes UI/Cache
  revalidatePath(path);
  return { success: true };
}
