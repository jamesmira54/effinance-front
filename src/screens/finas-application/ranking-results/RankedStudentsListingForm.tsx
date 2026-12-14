import { useState } from "react";
import { useFormik } from "formik";
import Alert from "@/components/Alert/Alert";
import { APPLICATION_STAGE, APPLICATION_STATUS } from "@/utils/constant";
import Throbber from "@/components/common/Throbber";
import { ApplicationAPIService } from "@/api";
import { apiErrorMessage } from "@/utils/helpers";
import { RankingListFormProps } from "../ranking-list/RankingList.types";

export interface AwardTarget {
    studentId: string;
    sponsorshipId: string;
    name: string;
}

/**
 * Awards an applicant from the finalized ranking. It marks the applicant RANKED in
 * Ranking Selection; the backend checks that the student is in the finalized ranking,
 * then moves them to FINAS Proper as AWARDED and assigns the award number.
 */
const RankedStudentsListingForm: React.FC<{
    target: AwardTarget;
    onSuccess: () => void;
}> = ({ target, onSuccess }) => {
    const ApplicationAPI = new ApplicationAPIService();
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [succeeded, setSucceeded] = useState<boolean>(false);

    const formik = useFormik<RankingListFormProps>({
        initialValues: {
            studentId: target.studentId,
            sponsorshipId: target.sponsorshipId,
            appStage: APPLICATION_STAGE.RANKING_SELECTION,
            appStatus: APPLICATION_STATUS.RANKED,
            remarks: "",
        },
        onSubmit: async (values) => {
            setErrorMessage("");
            setSucceeded(false);
            try {
                await ApplicationAPI.updateApplicationStatus(target.studentId, values);
                setSucceeded(true);
                onSuccess();
            } catch (error) {
                setErrorMessage(apiErrorMessage(error, "An error occurred while awarding the applicant."));
            }
        },
    });

    return (
        <form onSubmit={formik.handleSubmit}>
            {(succeeded || errorMessage) && (
                <div className="mb-5">
                    <Alert
                        variant={errorMessage ? "error" : "success"}
                        title={errorMessage ? "Error" : "Success!"}
                        message={errorMessage || "Applicant awarded. They now appear in FINAS Proper."}
                        showLink={false}
                    />
                </div>
            )}

            <p className="mb-4">
                Award <span className="font-semibold text-black dark:text-white">{target.name}</span> from the
                finalized ranking? They move to FINAS Proper as Awarded and get an award number.
            </p>

            <textarea
                rows={6}
                placeholder="Add your remarks here..."
                aria-label="Remarks"
                className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5 py-3 text-black outline-none transition focus:border-primary active:border-primary disabled:cursor-default disabled:bg-whiter dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary dark:disabled:bg-black"
                value={formik.values.remarks}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                name="remarks"
            ></textarea>

            <div className="mt-5 flex justify-end">
                {formik.isSubmitting ? (
                    <Throbber />
                ) : (
                    <input
                        type="submit"
                        value="Award"
                        disabled={succeeded}
                        className="w-50 cursor-pointer rounded-lg border border-primary bg-primary p-4 text-white transition hover:bg-opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                )}
            </div>
        </form>
    );
};

export default RankedStudentsListingForm;
