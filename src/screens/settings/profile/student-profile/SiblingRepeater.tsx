import React from "react";
import Input from "@/components/Inputs/Input";
import Select from "@/components/Inputs/Select/Select";
import CheckBox from "@/components/Checkboxes";
import { SiblingFormRow } from "./StudentProfile.types";

const SIBLING_STATUS_OPTIONS = ["Single", "Married", "Widowed", "Divorced"].map((status) => ({
  value: status,
  label: status,
}));

const emptySibling: SiblingFormRow = {
  siblingName: "",
  siblingBdate: "",
  siblingStatus: "",
  livingWithParents: false,
  ownHouse: false,
};

const ageFromBirthdate = (birthdate: string): number | "" => {
  if (!birthdate) return "";
  const born = new Date(`${birthdate}T00:00:00`);
  if (Number.isNaN(born.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const birthdayPassed =
    today.getMonth() > born.getMonth() ||
    (today.getMonth() === born.getMonth() && today.getDate() >= born.getDate());
  if (!birthdayPassed) age -= 1;
  return age < 0 ? "" : age;
};

interface SiblingRepeaterProps {
  siblings: SiblingFormRow[];
  onChange: (siblings: SiblingFormRow[]) => void;
}

const SiblingRepeater: React.FC<SiblingRepeaterProps> = ({ siblings, onChange }) => {
  const updateSibling = <K extends keyof SiblingFormRow>(index: number, field: K, value: SiblingFormRow[K]) => {
    onChange(siblings.map((sibling, i) => (i === index ? { ...sibling, [field]: value } : sibling)));
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-6">
      {siblings.map((sibling, index) => (
        <div key={index} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Input
              type="text"
              label="Name"
              placeholder="Name"
              value={sibling.siblingName}
              onChange={(e) => updateSibling(index, "siblingName", e.target.value)}
            />
            <Input
              type="date"
              label="Birthdate"
              max={today}
              value={sibling.siblingBdate}
              onChange={(e) => updateSibling(index, "siblingBdate", e.target.value)}
            />
            <Input type="number" label="Age" placeholder="Age" value={ageFromBirthdate(sibling.siblingBdate)} readOnly />
            <Select
              label="Status"
              placeholder="Status"
              options={SIBLING_STATUS_OPTIONS}
              isMultiple={false}
              value={SIBLING_STATUS_OPTIONS.find((opt) => opt.value === sibling.siblingStatus) || null}
              onChange={(option) => updateSibling(index, "siblingStatus", option ? (option as { value: string }).value : "")}
            />
            <div className="flex items-center gap-2">
              <CheckBox
                name={`livingWithParents-${index}`}
                checked={sibling.livingWithParents}
                onChange={(val) => updateSibling(index, "livingWithParents", val)}
              />
              <label>Living With Parents</label>
            </div>
            <div className="flex items-center gap-2">
              <CheckBox
                name={`ownHouse-${index}`}
                checked={sibling.ownHouse}
                onChange={(val) => updateSibling(index, "ownHouse", val)}
              />
              <label>Own House</label>
            </div>
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={() => onChange(siblings.filter((_, i) => i !== index))}
              className="text-sm text-red-500 hover:underline"
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...siblings, { ...emptySibling }])}
        className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow transition hover:bg-blue-700"
      >
        Add Sibling
      </button>
    </div>
  );
};

export default SiblingRepeater;
