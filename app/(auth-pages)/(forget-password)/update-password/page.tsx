import { Update_passwordForm} from "../../../../components/ui/update-password"
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <Update_passwordForm/>
  );
}