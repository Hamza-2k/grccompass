"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CreateSupabaseServerClient } from "@/lib/supabase/server";

export async function login(formData: FormData) {
  console.log("Login form submitted with data:")
  
  const supabase = await CreateSupabaseServerClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);
  console.log("LOGIN ERROR:", error);

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const supabase = await CreateSupabaseServerClient();

  const payload = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  // Log the payload (without password in real logs) and the response for debugging.
  console.log("signup payload (email):", payload.email);

  const res = await supabase.auth.signUp(payload);
  console.log("supabase signUp response:", res);

  // res may contain data and/or error depending on auth settings
  if (res.error) {
    console.log("signUp error:", res.error.message);
    redirect(`/signup?error=${encodeURIComponent(res.error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signout() {
  const supabase = await CreateSupabaseServerClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Sign out error:", error.message);
  }

  revalidatePath("/", "layout");
  redirect("/login");
}
