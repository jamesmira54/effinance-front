import { SelectOption } from "@/components/Inputs/Select/Select.types";

export interface APIStudentListResponse {
    studentId: string;
    userId: string;
    firstName: string;
    middleName: string;
    lastName: string;
    extensionName: string;
    sex: string;
    placeOfBirth: string;
    birthdate: string;
    height: number;
    weight: number;
    permanentStreet: string;
    permanentBrgyId: number;
    permanentBrgyName: string;
    permanentBrgyCode: string;
    permanentCitymunId: number;
    permanentCitymunName: string;
    permanentCitymunCode: string;
    permanentProvinceId: number;
    permanentProvinceName: string;
    permanentProvinceCode: string;
    permanentRegionId: number;
    permanentRegionName: string;
    permanentRegionCode: string;
    permanentZipCode: number;
    permanentCountry: string;
    currentStreet: string;
    currentBrgyId: number;
    currentBrgyName: string;
    currentBrgyCode: string;
    currentCitymunId: number;
    currentCitymunName: string;
    currentCitymunCode: string;
    currentProvinceId: number;
    currentProvinceName: string;
    currentProvinceCode: string;
    currentRegionId: number;
    currentRegionName: string;
    currentRegionCode: string;
    currentZipCode?: number;
    currentCountry?: string;
    email: string;
    mobileNumber: string;
    isSoloParent: boolean;
    isChildOfSoloParent: boolean;
    isIndigenousPeople: boolean;
    indigenousGroup?: string;
    isSped: boolean;
    isPwd: boolean;
    emergencyContactName: string;
    emergencyContactNumber: string;
    g12AcademicStrand?: string;
    g12ProgramName?: string;
    g12AwardHonor?: string;
    g12Organization?: string;
    g12YearOfGraduation?: number;
    g12SchoolName?: string;
    collegeProgramName?: string;
    collegeYearLevel?: number;
    collegeAwardHonor?: string;
    collegeOrganization?: string;
    collegeSchoolId?: string;
    collegeSchoolName?: string;
    fatherLastName: string;
    fatherFirstName: string;
    fatherMiddleName?: string;
    fatherExtension?: string;
    fatherOccupation: string;
    fatherIncome?: number;
    fatherMobileNumber: string;
    motherMaidenLastName: string;
    motherMaidenFirstName: string;
    motherMaidenMiddleName?: string;
    motherMaidenExtension?: string;
    motherOccupation: string;
    motherIncome?: number;
    motherMobileNumber: string;
    guardianLastName: string;
    guardianFirstName: string;
    guardianMiddleName?: string;
    guardianExtension?: string;
    guardianOccupation: string;
    guardianIncome?: number;
    guardianMobileNumber: string;
    numberOfSiblings: number;
    emergencyContactName2: string;
    emergencyContactNumber2: string;
    shsGwa: number | null;
    collegeGwa: number | null;
    /** "Do you have a scholarship from outside FINAS?"; null = not answered yet. */
    hasExternalScholarship: boolean | null;
    externalScholarshipName: string | null;
    siblings?: SiblingRequest[];
}


export interface SiblingRequest {
    studentId: string;
    siblingName: string;
    siblingBdate: string;
    siblingAge: number;
    siblingStatus: string;
    livingWithParents: boolean;
    ownHouse: boolean;
}

export interface APIStudentFilesRes {
    id: string;
    filename: string;
    filetype: string;
}


export interface APIFileTypesProps {
    id: string;
    name: string;
}


export interface APIFileTypesRes {
    count: number;
    fileTypes: APIFileTypesProps[];
}

export interface APIFileUploadPayload {
    applicationForm: File;
    fileTypeId: string;
    studentId: string;
} 