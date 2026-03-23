import Link from "next/link";
import { SignupForm } from "../../../components/ui/signup-form"

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <SignupForm />
  );
}