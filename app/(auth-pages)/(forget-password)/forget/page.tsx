import { ForgetForm } from "../../../../components/ui/forget-form"
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <ForgetForm/>
  );
}