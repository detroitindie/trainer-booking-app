import { redirect } from "next/navigation";
import { isAdminSessionValid } from "@/lib/adminSession";
import { LoginForm } from "@/app/ui/LoginForm";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdminSessionValid()) redirect("/admin");
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10 text-zinc-950">
      <div className="mx-auto w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">Вхід тренера</h1>
        <p className="mt-2 text-sm text-zinc-600">Введіть пароль адміністратора.</p>
        <LoginForm hasError={params.error === "1"} />
      </div>
    </main>
  );
}
