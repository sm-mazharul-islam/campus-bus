import { getCurrentUser } from "@/actions/auth";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/dashboard/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardRoute() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Enforce secure role-based access: strictly ADMIN role required
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return <AdminDashboard user={user} />;
}
