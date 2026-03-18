import { login } from "@/app/auth/actions";
import Link from "next/link";
import { LoginForm } from "../../../components/ui/login-form"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <LoginForm/>
  );
}