"use client";

import { FormEvent, ReactNode } from "react";
import { FaSearch } from "react-icons/fa";
import Button from "@/components/Button";
import Select from "@/components/Inputs/Select/Select";
import { SelectOption } from "@/components/Inputs/Select/Select.types";
import { ReportFilters as ReportFiltersValue } from "@/types/report.types";
import { Option, SEMESTER_OPTIONS, YEAR_LEVEL_OPTIONS } from "./reportHelpers";

interface ReportFiltersProps {
  idPrefix: string;
  value: ReportFiltersValue;
  onChange: (next: ReportFiltersValue) => void;
  onApply: () => void;
  sponsorshipOptions: Option[];
  academicYearOptions: Option[];
  submitLabel?: string;
  submitDisabled?: boolean;
  showYearLevel?: boolean;
  children?: ReactNode;
}

const ALL_YEARS: Option = { value: "", label: "All Academic Years" };
const ALL_SEMESTERS: Option = { value: "", label: "All Semesters" };

// react-select passes an array for multi selects; the shared Select types only the single case.
const multiValues = (selected: unknown) => (Array.isArray(selected) ? (selected as SelectOption[]).map((option) => option.value) : []);

const ReportFilters = ({ idPrefix, value, onChange, onApply, sponsorshipOptions, academicYearOptions, submitLabel = "Apply", submitDisabled = false, showYearLevel = true, children }: ReportFiltersProps) => {
  const yearOptions = [ALL_YEARS, ...academicYearOptions];
  const semesterOptions = [ALL_SEMESTERS, ...SEMESTER_OPTIONS];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onApply();
  };

  return (
    <form onSubmit={submit} className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="md:col-span-2">
        <Select
          name={`${idPrefix}-sponsorships`}
          label="Sponsorships"
          placeholder="All Sponsorships"
          isMultiple
          options={sponsorshipOptions}
          value={sponsorshipOptions.filter((option) => value.sponsorshipIds.includes(option.value))}
          onChange={(selected) => onChange({ ...value, sponsorshipIds: multiValues(selected) })}
        />
      </div>
      <Select
        name={`${idPrefix}-academic-year`}
        label="Academic Year"
        options={yearOptions}
        value={yearOptions.find((option) => option.value === value.academicYear) ?? ALL_YEARS}
        onChange={(selected) => {
          const academicYear = String(selected?.value ?? "");
          onChange({ ...value, academicYear, semester: academicYear ? value.semester : null });
        }}
      />
      <Select
        name={`${idPrefix}-semester`}
        label="Semester"
        options={semesterOptions}
        value={semesterOptions.find((option) => option.value === String(value.semester ?? "")) ?? ALL_SEMESTERS}
        onChange={(selected) => onChange({ ...value, semester: selected?.value ? Number(selected.value) : null })}
        {...{ isDisabled: !value.academicYear }}
      />
      {showYearLevel && (
        <div className="md:col-span-2">
          <Select
            name={`${idPrefix}-year-levels`}
            label="Year Level"
            placeholder="All Year Levels"
            isMultiple
            options={YEAR_LEVEL_OPTIONS}
            value={YEAR_LEVEL_OPTIONS.filter((option) => value.yearLevels.includes(Number(option.value)))}
            onChange={(selected) => onChange({ ...value, yearLevels: multiValues(selected).map(Number) })}
          />
        </div>
      )}
      {children}
      <div className="flex items-end">
        <Button type="submit" className="bg-primary" startIcon={<FaSearch />} disabled={submitDisabled}>{submitLabel}</Button>
      </div>
    </form>
  );
};

export default ReportFilters;
