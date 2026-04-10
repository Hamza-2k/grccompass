"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CreateSupabaseServerClient } from "@/lib/supabase/server";
import { SupabaseClient } from "@supabase/supabase-js";

export async function login(prevState:{error:string|null},formData: FormData) {
  const supabase = await CreateSupabaseServerClient();

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    return { error: "Invalid login" }

  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}



export async function signup(prevState:{error:null|string},formData: FormData) {
  const supabase = await CreateSupabaseServerClient();

  const name = (formData.get("name") as string).trim();
  const email = (formData.get("email") as string).trim();
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword")?.toString()
  if (password !== confirmPassword) {
    return { error: "Passwords do not match" }
  }
  const payload = {
    email: email,
    password: password,
    options: {
      data: {
        full_name: name,
        display_name: name,
      },
    },
  };



  const {  data, error } = await supabase.auth.signUp(payload);

  if (data.user) {
    return { error: "This email is already registered. Try logging in." }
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

export async function ForgotPassword(
  prevState: { error: string | null; success: string | null },
  formData: FormData
) {
  const supabase = await CreateSupabaseServerClient()

  const email = formData.get("email")?.toString()

  if (!email) {
    return { error: "Email is required", success: null }
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "https://grccompass.vercel.app/login/update-password",
  })

  if (error) {
    return { error: error.message, success: null }
  }

  return {
    error: null,
    success: "If this email exists, a reset link has been sent."
  }
}


export async function UpdatePassword(
  prevState: { error: string | null },
  formData: FormData
) {
  const supabase = await CreateSupabaseServerClient()
  const { data } = await supabase.auth.getSession()
  if(!data.session){
    redirect('/login')
  }

  const password = formData.get("password")?.toString()
  const confirmPassword = formData.get("confirmPassword")?.toString()
  if (password !== confirmPassword) {
    return { error: "Passwords do not match" }
  }


  const { error } = await supabase.auth.updateUser({
    password: password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/", "layout")
  redirect("/login")
}
