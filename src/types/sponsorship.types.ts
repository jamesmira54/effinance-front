import { APPLICATION_STAGE, APPLICATION_STATUS } from "@/utils/constant";

export type SponsorshipStatus = "OPEN" | "CLOSED" | "COMPLETED";

export interface PublicSponsorshipResponse {
    id: string;
    name: string;
    /** Sponsorship name with its batch number, built by the API. */
    displayName: string;
    batchNumber: number | null;
    sponsorName: string;
    academicYearStart: number;
    academicYearEnd: number;
    durationFrom: string | null;
    durationTo: string | null;
    slot: number;
    status: SponsorshipStatus;
    /** True only when active, OPEN and with free application slots (decided by the API). */
    applicationOpen: boolean;
    /** "Application Open" or "Application Closed", from the API. */
    applicationStatusLabel: string;
    sponsorshipSchool: { schoolId: string; schoolName: string }[];
    sponsorshipRequirements: { fileId: string; fileName: string }[];
}

export interface PublicSponsorshipListResponse {
    data: PublicSponsorshipResponse[];
    total: number;
}

export interface IneligibleReason {
    /** e.g. SCHOOL_NOT_SET, SCHOLARSHIP_DECLARATION_MISSING, HAS_EXISTING_SCHOLARSHIP. */
    code: string;
    message: string;
}

export interface APISponsorhipPayload {
    name: string;
    sponsorId: string;
    academicYearId:  string;
    durationFrom: string;
    durationTo: string;
    batchNumber: number;
    limit: number;
    slot: number;
    fundAllocation: number;
    sponsorshipRequirements: string[];
    sponsorshipSchool: string[];
    /** False: students who already have a scholarship cannot apply. Defaults to true on the API. */
    allowExistingScholarship?: boolean;
}


export interface APISponsorshipListResponse {
    id: string;
    name: string;
    /** Sponsorship name with its batch number, built by the API. */
    displayName?: string;
    sponsorId: string;
    sponsorName: string;
    coordinatorId: string;
    coordinatorName: string;
    academicYearId: string;
    academicYearEnd: number;
    academicYearStart: number;
    durationFrom: string;
    durationTo: string;
    batchNumber: number;
    limit: number;
    slot: number;
    fundAllocation: number;
    status: SponsorshipStatus;
    /** Setup Manager "Active" switch: false while the sponsor is not participating. */
    isActive: boolean;
    /** True only when active, OPEN and with free application slots (decided by the API). */
    applicationOpen: boolean;
    /** "Application Open" or "Application Closed", from the API. */
    applicationStatusLabel: string;
    allowExistingScholarship?: boolean;
    /** Student grants list only: whether this student can apply, decided by the API. */
    eligible?: boolean;
    /** Student grants list only: why the student cannot apply. */
    ineligibleReasons?: IneligibleReason[];
    studentCount: number;
    sponsorshipSchool: SponsorshipSchoolProps[];
    sponsorshipRequirements: SponsorshipRequirements[];
    students: studentsAPI[],
    criterion: any[];
    pairwise: any[];
    allowancePerStudent: number;
}

export interface SponsorshipSchoolProps {
    schoolId: string;
    schoolName: string;
}

export interface SponsorshipRequirements {
    fileId: string;
    fileName: string;
}

export interface studentsAPI {
    studentId: string;
    studentName: string;
}

export interface SponsorshipApplicationResponse {
    id: string;
    appNumber: string;
    studentId: string;
    sponsorshipId: string;
    appStatus: string;
    appStage: string;
    applicantName: string;
    sex: string;
    program: string;
    yearLevel: string;
    municipality: string; 
    finAssname: string;
    dateOfApp: string;
    remarks?: string | null;
}

export interface AppliedSponsorshipDetailResponse {
    appId: string;
    studentId: string;
    studentName: string;
    studentSex: string;
    programName: string;
    yearLevel: string;
    sponsorshipId: string;
    sponsorshipName: string;
    sponsorshipRemarks: string;
    sponsorshipStatus: typeof APPLICATION_STATUS[keyof typeof APPLICATION_STATUS];
    sponsorshipStage: typeof APPLICATION_STAGE[keyof typeof APPLICATION_STAGE];
    applicationDate: string;
    sponsorshipRequirement: SponsorshipRequirements[];
}


export interface CustomCriterionData {
    id: string;
    studentId: string;
    sponsorshipId: string;
    sponsorshipCriterionId: string;
    value: number;
}

export interface RankingCriterion {
    id: string;
    name: string;
    label: string;
    preference: "MAX" | "MIN";
    /** AHP weight; the weights add up to 1. */
    weight: number;
}

export interface RankingBreakdownValue {
    raw: number;
    normalized: number;
    weighted: number;
}

/** One ranked applicant; the preview sends `id`, a finalized result sends `studentId`. */
export interface RankingRow {
    id?: string;
    studentId?: string;
    appId: string | null;
    name: string;
    rank: number;
    score: number;
    sPlus: number;
    sMinus: number;
    breakdown: Record<string, RankingBreakdownValue>;
}

/** GET /rank-student/:id/preview: live ranking, nothing saved. */
export interface RankingPreview {
    sponsorshipId: string;
    criteria: RankingCriterion[];
    consistency: { n: number; lambdaMax: number; ci: number; ri: number; cr: number };
    results: RankingRow[];
}

/** GET /rank-student/:id/result (null until finalized) and POST .../finalize. */
export interface RankingSnapshot {
    id: string;
    sponsorshipId: string;
    finalizedAt: string;
    finalizedBy: string;
    criteria: RankingCriterion[];
    consistency: { cr: number; lambdaMax: number };
    results: RankingRow[];
}
