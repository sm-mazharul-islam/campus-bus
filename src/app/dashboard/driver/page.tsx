import { getCurrentUser } from "@/actions/auth";
import { redirect } from "next/navigation";
import DriverDashboard from "@/components/dashboard/driver-dashboard";

export const dynamic = "force-dynamic";

export default async function DriverDashboardRoute() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Enforce secure role-based access: only DRIVER and ADMIN can access the driver console
  if (user.role !== "DRIVER" && user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return <DriverDashboard user={user} />;
}
