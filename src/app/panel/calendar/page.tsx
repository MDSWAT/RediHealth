import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CalendarDashboard } from "@/components/panel/CalendarDashboard";
import { loadPatients } from "@/lib/data/patients";
import { countAttentionRequests } from "@/lib/data/requests";
import { isCountryConfigured } from "@/lib/database";
import type { PatientItem } from "@/lib/types/patient";
import { getUserWorkerContext } from "@/lib/worker-auth";
import { withRequestLangPrefix } from "@/lib/i18n/server-routing";
import { createPageMetadata } from "@/lib/i18n/page-metadata";

export const generateMetadata = createPageMetadata("calendar", "Calendar - RediHealth panel", "");

export default async function CalendarPage() {
  const session = await auth();

  if (!session?.user) {
    redirect(await withRequestLangPrefix("/sign-in"));
  }

  const userEmail = session.user.email || "staff account";
  const workerContext = await getUserWorkerContext(userEmail);
  if (!workerContext.workerId && !workerContext.lookupFailed) redirect(await withRequestLangPrefix("/sign-in"));

  let patients: PatientItem[] = [];
  let pendingRequestsCount = 0;
  let databaseAvailable = isCountryConfigured(workerContext.country) && !workerContext.lookupFailed;

  if (databaseAvailable) {
    try {
      [patients, pendingRequestsCount] = await Promise.all([
        loadPatients({
          country: workerContext.country,
          scopeToWorkerId: workerContext.isAdmin ? null : workerContext.workerId,
          projection: "list",
        }),
        countAttentionRequests(workerContext.country),
      ]);
    } catch (error) {
      console.error("Failed to load calendar dashboard data", error);
      databaseAvailable = false;
    }
  }

  return (
    <CalendarDashboard
      initialPatients={patients}
      userEmail={userEmail}
      userRole={workerContext.role}
      isAdmin={workerContext.isAdmin}
      databaseAvailable={databaseAvailable}
      pendingRequestsCount={pendingRequestsCount}
    />
  );
}
