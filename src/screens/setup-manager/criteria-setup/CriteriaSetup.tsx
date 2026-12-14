'use client';

import PairwiseMatrix from './PairwiseMatrix';
import ConsistencyPanel from './ConsistencyPanel';
import { buildPairwisePayload, normalizeSavedPairwise, syncPairs } from './pairwise';
import { Criteria, CriteriaColumnData, CriteriaConsistency, CriterionCategory } from './CriteriaSetup.types';
import { useFormik } from 'formik';
import Select from '@/components/Inputs/Select';
import { SponsorshipAPIService } from "@/api";
import { SponsorshipDetailsProps } from '../sponsorship/Sponsorship.types';
import { useMemo, useState } from 'react';
import Button from '@/components/Button';
import { useRouter } from "next/navigation";
import Alert from '@/components/Alert';
import { IoIosArrowRoundBack } from "react-icons/io";
import { useLoader } from '@/context/LoaderContext';
import Modal from '@/components/Modal/Modal';
import styled from 'styled-components';
import { apiErrorMessage, capitalizeAndSpace } from '@/utils/helpers';

const ActionModal = styled(Modal)`

`;

type CategoryOption = {
  label: string;
  value: string;
};

interface CriteriaSetupProps {
  serverData: {
    sponsorshipDetails: SponsorshipDetailsProps;
    criterionCategories: CriterionCategory[];
    dataSources: CriteriaColumnData[];
  };
}

export default function CriteriaSetup({ serverData }: CriteriaSetupProps) {

  const { showLoader, hideLoader } = useLoader();
  const SponsorshipAPI = new SponsorshipAPIService();
  const { sponsorshipDetails, criterionCategories, dataSources } = serverData;
  const allCriterions = criterionCategories.flatMap((cat) => cat.criterions);
  const categoryByCriterion = new Map<string, string>(
    criterionCategories.flatMap((cat) => cat.criterions.map((criterion) => [criterion.name, cat.name] as [string, string]))
  );
  const studentColumns = dataSources.find((data) => data.name === 'student')?.columns || [];
  const sponsorAppColumns = dataSources.find((data) => data.name === 'sponsorshipApplications')?.columns || [];
  const [isEditable, setIsEditable] = useState<boolean>(sponsorshipDetails.criterion.length > 0);
  const [showCancel, setShowCancel] = useState<boolean>(false);
  const router = useRouter();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [consistency, setConsistency] = useState<CriteriaConsistency | null>(sponsorshipDetails.consistency ?? null);
  const [openConfirmModal, setOpenConfirmModal] = useState<boolean>(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(() =>
    criterionCategories[0]?.id ? [criterionCategories[0].id] : []
  );

  const formatLabel = (name: string) =>
    name
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

  const mapCriterion = (criterion: any): Criteria => ({
    name: criterion.name,
    label: formatLabel(criterion.name),
    dataSource: criterion.dataSource || 'CUSTOM_INPUT',
    formulaType: criterion.formulaType || null,
    preference: criterion.preference || 'MAX',
    requiredColumns: criterion.requiredColumns || []
  });

  const defaultCriterions =
    sponsorshipDetails.criterion.length > 0
      ? sponsorshipDetails.criterion
      : criterionCategories[0].criterions;

  const pairwiseInitial = normalizeSavedPairwise(
    (defaultCriterions || []).map((criterion: any) => criterion.name),
    sponsorshipDetails.pairwise || []
  );

  const formik = useFormik({
    initialValues: {
      criterionCategoryId: criterionCategories[0].id,
      criteria: (defaultCriterions || []).map(mapCriterion) as Criteria[],
      pairwise: pairwiseInitial
    },

    onSubmit: async (values) => {
      const criteriaNames = values.criteria.map((c) => c.name);
      const pairwise = buildPairwisePayload(criteriaNames, values.pairwise);

      const payload = {
        criterionCategoryId: values.criterionCategoryId,
        criteria: values.criteria,
        pairwise
      };

      setSaveError(null);
      try {
        showLoader();
        await SponsorshipAPI.updateSponsorshipCriterion(sponsorshipDetails.id, payload);
        setOpenConfirmModal(true);
        try {
          const fresh = await SponsorshipAPI.getSponsorshipDetails(sponsorshipDetails.id);
          setConsistency(fresh?.consistency ?? null);
        } catch {
          // Keep the previous panel; the save itself succeeded.
        }
      } catch (err: any) {
        // The API explains rejected comparisons, e.g. the CR and the pair to review.
        setSaveError(apiErrorMessage(err, "Could not save the criteria."));
      } finally {
        const formElemet = document.querySelector('form');
        if(formElemet) {
          formElemet.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        hideLoader();
      }

    }
  });

  const handleCategoryChange = (selectedOptions: CategoryOption | CategoryOption[] | null) => {
    const options = Array.isArray(selectedOptions)
      ? selectedOptions
      : selectedOptions
        ? [selectedOptions]
        : [];
    const nextSelectedIds = options.map((option) => option.value);
    const newlySelectedIds = nextSelectedIds.filter(
      (categoryId) => !selectedCategoryIds.includes(categoryId)
    );
    const categoriesToAdd = criterionCategories.filter((category) =>
      newlySelectedIds.includes(category.id)
    );

    setSelectedCategoryIds(nextSelectedIds);

    if (categoriesToAdd.length === 0) return;

    const existingCriteriaNames = new Set(formik.values.criteria.map((criterion) => criterion.name));
    const criteriaToAdd = categoriesToAdd
      .flatMap((category) => category.criterions)
      .filter((criterion: any) => !existingCriteriaNames.has(criterion.name))
      .map(mapCriterion);

    if (criteriaToAdd.length === 0) return;

    const updatedCriteria = [...formik.values.criteria, ...criteriaToAdd];
    const updatedPairwise = syncPairs(updatedCriteria.map((criterion) => criterion.name), formik.values.pairwise);

    formik.setValues({
      ...formik.values,
      criterionCategoryId: categoriesToAdd[categoriesToAdd.length - 1].id,
      criteria: updatedCriteria,
      pairwise: updatedPairwise
    });
  };


  const categoryOptions = useMemo(() => {
    return criterionCategories.map((cat) => ({
      label: cat.name.replace(/\b\w/g, (c) => c.toUpperCase()),
      value: cat.id,
    }));
  }, [criterionCategories]);

  const selectedCategory = useMemo(() => {
    return categoryOptions.filter((option) =>
      selectedCategoryIds.includes(option.value)
    );
  }, [categoryOptions, selectedCategoryIds]);


  // Reload the list (not router.back()) so newly saved criteria, such as a
  // Custom Input one, show up there right away.
  const handleBack = () => {
    router.push('/setup-manager/sponsorships');
    router.refresh();
  };

  const confirmNotif = () => {
      setOpenConfirmModal(false);
  };


  return (
    <div className="p-4 space-y-6">
      <h2 className="text-title-md2 font-semibold text-black dark:text-white">
        {sponsorshipDetails.displayName || sponsorshipDetails.name}
      </h2>
      <Button startIcon={<IoIosArrowRoundBack/>} onClick={handleBack} variants={'text'}>Go Back</Button>
      {saveError && (
          <div className="mt-5" role="alert">
              <Alert variant="error" title="Criteria not saved" message={saveError} showLink={false} />
              <Button variants="text" onClick={() => setSaveError(null)}>Dismiss</Button>
          </div>
      )}
      
      {!isEditable ?
        <div>
          <label className="block font-medium mb-2">
            Select Criterion Category
          </label>

          <Select
            id="criterionCategory"
            name="criterionCategory"
            label=""
            options={ categoryOptions }
            isMultiple={true}
            value={ selectedCategory }
            onChange={(option) => handleCategoryChange(option as CategoryOption | CategoryOption[] | null)}
            className='w-full'
          />
        </div>
      :
       <Button variants="default" className='bg-primary' onClick={() => {
          setIsEditable(false);
          setShowCancel(true);
        }}>
          Edit Criteria
        </Button>
      }

      {showCancel && !isEditable && (
        <Button className='mt-5 bg-warning' variants="default" onClick={() => handleBack()}>
          Cancel
        </Button>
      )}

      <form onSubmit={formik.handleSubmit} className="space-y-6">
        <PairwiseMatrix
          formik={formik}
          studentColumns={studentColumns}
          sponsorAppColumns={sponsorAppColumns}
          allCriterions={allCriterions}
          categoryOf={(name) => categoryByCriterion.get(name)}
        />

        <ConsistencyPanel consistency={consistency} labelFor={capitalizeAndSpace} />

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-green-600 text-white px-6 py-2 rounded-xl"
          >
            Save Criteria
          </button>
        </div>
      </form>

       <ActionModal isTextCentered={true} title="Update Confirmation" className="max-w-100" isOpen={openConfirmModal} onClose={() => confirmNotif()}>
          <div className="text-center">
              <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                  Sponsorship Criteria Updated Successfully!
              </p>

              <div className="flex items-center justify-center w-full gap-6 mt-8">
                  <Button className="bg-primary" onClick={() => confirmNotif()}> Okay </Button>
              </div>
          </div>
      </ActionModal>
    </div>
  );
}
