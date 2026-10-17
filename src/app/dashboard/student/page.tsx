import { getCurrentUser } from "@/actions/auth";
import { redirect } from "next/navigation";
import StudentDashboard from "@/components/dashboard/student-dashboard";

export const dynamic = "force-dynamic";

export default async function StudentDashboardRoute() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Enforce secure role-based access: drivers and admins are redirected to their consoles
  if (user.role === "DRIVER") {
    redirect("/dashboard/driver");
  } else if (user.role === "ADMIN") {
    redirect("/dashboard/admin");
  }

  return <StudentDashboard user={user} />;
}
