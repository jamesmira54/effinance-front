import { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumbs/Breadcrumb";
import { AcademicAPIService, AuthAPIService, MonitoringAPIService, UserAPIService } from "@/api";
import MonitoringList from "@/screens/monitoring/MonitoringList";
import { USER_ROLE } from "@/utils/constant";
import { apiErrorMessage } from "@/utils/helpers";
import { GranteeListResponse } from "@/types/monitoring.types";

export const metadata: Metadata = { title: "Effinance - Monitoring List" };

// Sponsors view the list read-only; only admins and coordinators change statuses.
const canUpdateStatus = async () => {
  const session = await new AuthAPIService().me();
  const profile = await new UserAPIService().profile(session?.userId ?? "");
  return profile?.userType === USER_ROLE.ADMIN || profile?.userType === USER_ROLE.COORDINATOR;
};

const MonitoringListPage = async () => {
  const monitoringAPI = new MonitoringAPIService();
  const academicAPI = new AcademicAPIService();
  let loadError = "";
  // Every backend failure is a 400, so catch each request and still render the page.
  const [initialData, academicYears, canUpdate] = await Promise.all([
    monitoringAPI.getGrantees({ type: "all", offset: 0, limit: 50 }).catch((error): GranteeListResponse | null => {
      loadError = apiErrorMessage(error, "Unable to load the monitoring list.");
      return null;
    }),
    academicAPI.getAllAcademicYears().catch(() => []),
    canUpdateStatus().catch(() => false),
  ]);

  return <>
    <Breadcrumb pageName="Monitoring List" />
    <MonitoringList initialData={initialData || { totalCount: 0, grantees: [] }} academicYears={academicYears || []} canUpdate={canUpdate} loadError={loadError} />
  </>;
};

export default MonitoringListPage;
