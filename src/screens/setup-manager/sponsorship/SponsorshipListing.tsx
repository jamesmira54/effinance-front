"use client";

import type { TableColumn } from 'react-data-table-component';
import Button from "@/components/Button";
import { RiDeleteBin5Line } from "react-icons/ri";
import { CiSquarePlus } from "react-icons/ci";
import { Fragment, useEffect, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import { styled } from "styled-components";
import SponsorshipForm from "./SponsorshipForm";
import { CiEdit } from "react-icons/ci";
import { APIAcademicYearProps, APIFileTypesProps, APIUserProfileResponse } from "@/types";
import { SchoolListProps } from "@/types/shools.types";
import { APISponsorshipListResponse, SponsorshipRequirements, SponsorshipSchoolProps, SponsorshipStatus } from "@/types/sponsorship.types";
import { apiErrorMessage, formatCurrency, FormattedDate } from "@/utils/helpers";
import { FaRegEye } from "react-icons/fa6";
import { SponsorshipAPIService } from "@/api";
import { useRouter } from "next/navigation";
import { BsClipboard2DataFill } from "react-icons/bs";
import DataTable from "@/components/DataTable";
import { MdDashboardCustomize } from "react-icons/md";
import { useLoader } from '@/context/LoaderContext';
import Switch from "@/components/Inputs/Switch/Switch";
import Badge from "@/components/Badge";
import Alert from "@/components/Alert";

const STATUS_OPTIONS: { value: SponsorshipStatus; label: string }[] = [
    { value: "OPEN", label: "Open" },
    { value: "CLOSED", label: "Closed" },
    { value: "COMPLETED", label: "Completed" },
];



const StyledModal = styled(Modal)`
    overflow: auto;
`;

const ActionModal = styled(Modal)`

`;

interface serverDataProps {
    coordinators: APIUserProfileResponse[];
    schools: SchoolListProps[];
    requirements: APIFileTypesProps[];
    academicYears: APIAcademicYearProps[];
    sponsorships: APISponsorshipListResponse[];
}

const SponsorshipListing: React.FC<{serverData: serverDataProps}> = ({
    serverData
}) => {
    
    const { showLoader, hideLoader } = useLoader();
    const SponsorshipAPI = new SponsorshipAPIService();
    const [openFormModal, setOpenFormModal] = useState<boolean>(false);
    const [openReqModal, setOpenReqModal] = useState<boolean>(false);
    const [openSchoolsModal, setOpenSchoolsModal] = useState<boolean>(false);
    const [openActionModal, setOpenActionModal] = useState<boolean>(false);
    const [data, setData] = useState<APISponsorshipListResponse[]>(serverData.sponsorships || []);
    const [selectedReqs, setSelectedReqs] = useState<SponsorshipRequirements[]>([]);
    const [selectedSchools, setSelectedSchools] = useState<SponsorshipSchoolProps[]>([]);
    const [selectedItem, setSelectedItem] = useState<APISponsorshipListResponse>({} as APISponsorshipListResponse);
    const [pendingDelId, setPendingDelId] = useState<string | null>(null);
    // Row whose status or Active change is saving; its controls stay disabled until it finishes.
    const [pendingId, setPendingId] = useState<string | null>(null);
    const [lifecycleError, setLifecycleError] = useState<string | null>(null);
    const router = useRouter();

    const { coordinators, schools, requirements, academicYears } = serverData || {};


    useEffect(() => {
        setData(serverData.sponsorships || []);
    }, [serverData.sponsorships]);

    const selectOptionsData = useMemo(() => ({
        coordinators: coordinators.map(({ firstName, lastName, userId }) => ({
            label: `${firstName} ${lastName}`,
            value: userId,
        })),
        schools: schools.map(({ name, id }) => ({
            label: name,
            value: id,
        })),
        requirements: requirements.map(({ name, id }) => ({
            label: name,
            value: id,
        })),
        academicYears: academicYears.map(({ academicYearStart, academicYearEnd, id }) => ({
            label: `${academicYearStart} - ${academicYearEnd}`,
            value: id,
        })),
    }), [coordinators, schools, requirements, academicYears]);


    const columns: TableColumn<APISponsorshipListResponse>[] = useMemo(() => [
        { name: "Financial Assistance Name", selector: (row:APISponsorshipListResponse) => row.name, sortable: true },
        { name: "Batch", width: '90px', selector: (row:APISponsorshipListResponse) => row.batchNumber, sortable: true },
        { name: "Sponsor", selector: (row:APISponsorshipListResponse) => row.sponsorName },
        { name: "Duration", width: '300px', selector: (row:APISponsorshipListResponse) => (
            `${FormattedDate(row.durationFrom)} - ${FormattedDate(row.durationTo)}`
        )},
        { name: "Fund Allocation", selector: (row:APISponsorshipListResponse) => formatCurrency(row.fundAllocation) },
        { name: "Status", width: '150px', cell: (row:APISponsorshipListResponse) => (
            <select
                aria-label={`Status for ${row.name}`}
                value={row.status}
                disabled={pendingId === row.id}
                onChange={(event) => changeStatus(row, event.target.value as SponsorshipStatus)}
                className="w-full rounded border border-stroke bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-60 dark:border-form-strokedark dark:bg-form-input"
            >
                {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        )},
        { name: "Active", width: '100px', cell: (row:APISponsorshipListResponse) => (
            <Switch
                id={`active-${row.id}`}
                ariaLabel={`Active: ${row.name}`}
                enabled={row.isActive}
                disabled={pendingId === row.id}
                onChange={() => changeActive(row)}
            />
        )},
        { name: "Applications", width: '190px', cell: (row:APISponsorshipListResponse) => (
            <Badge variants={row.applicationOpen ? "success" : "warning"}>{row.applicationStatusLabel}</Badge>
        )},
        { name: <div className="flex justify-center w-full">Requirements</div>, cell: (row:APISponsorshipListResponse) => (
            <div className="flex justify-center w-full">
                <Button onClick={() => ShowRequirements(row.sponsorshipRequirements) } variants="text" startIcon={<FaRegEye size={20}/>}/>
            </div>
        )},
        { name: <div className="flex justify-center w-full">Schools</div>, cell: (row:APISponsorshipListResponse) => (
            <div className="flex justify-center w-full">
                <Button onClick={() => ShowSchools(row.sponsorshipSchool) } variants="text" startIcon={<FaRegEye size={20}/>}/>
            </div>
        )},
        { name: <div className="flex justify-center w-full">Criterion</div>,cell: (row:APISponsorshipListResponse) => (
            <div className="flex justify-center w-full">
                <Button onClick={() => changeCritation(row.id)} variants="text" startIcon={<BsClipboard2DataFill className='text-success hover:text-primary' title="Update Criterion" size={20}/>}/>
            </div>
        )},
        { name: <div className="flex justify-center w-full">Custom</div>,cell: (row:APISponsorshipListResponse) => (
            <div className="flex justify-center w-full">
                {/* Shown once a saved criterion uses the Custom Input data source. */}
                {row.criterion?.some((criterion) => criterion.dataSource === "CUSTOM_INPUT") && (
                    <Button onClick={() => updateCustomCriterion(row.id)} variants="text" startIcon={<MdDashboardCustomize className='text-primary hover:text-success' title="Update Custom Criterion" size={20}/>}/>
                )}
            </div>
        )},
        { name: <div className="flex justify-center w-full">Action</div>, cell: (row:APISponsorshipListResponse) => (
            <div className="flex justify-center w-full">
                <div className="flex items-center space-x-3.5">
                    <Button onClick={() => handleEdit(row)} variants="text" startIcon={<CiEdit className='text-warning hover:text-primary' title="Edit" size={22}/>}/>
                    <Button onClick={() => onDeleteWaring(row.id)} variants="text" startIcon={<RiDeleteBin5Line className='text-danger hover:text-primary' title="Delete" size={20}/>}/>
                </div>
            </div>
        )},
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the row handlers only call stable setters and the API
    ], [pendingId]);

    const ShowRequirements = (reqs: SponsorshipRequirements[]) => {
        setOpenReqModal(true);
        setSelectedReqs(reqs);
    };

    const ShowSchools = (schools: SponsorshipSchoolProps[]) => {
        setOpenSchoolsModal(true);
        setSelectedSchools(schools);
    }

    const handleAddNew = () => {
        setSelectedItem({} as APISponsorshipListResponse);
        setOpenFormModal(true);
    }


    const handleEdit = (item: APISponsorshipListResponse) => {    
        setSelectedItem(item);
        setOpenFormModal(true);
    }

    const onDeleteWaring = async (fileId: string) => {
        setOpenActionModal(true);
        setPendingDelId(fileId);
    }

    const changeCritation = (sponsorId: string) => {
        showLoader();
        router.push(`/setup-manager/sponsorships/update-criterion/${sponsorId}`);
    }

    const updateCustomCriterion = (sponsorId: string) => {
        showLoader();
        router.push(`/setup-manager/sponsorships/update-custom-criterion/${sponsorId}`);
    }


    const onConfirmDelete = async () => {
        if (pendingDelId) {
            showLoader();
            setOpenActionModal(false);

            const response = await SponsorshipAPI.deleteSponsorship(pendingDelId);
            if (response) {
                setData((prevData) => prevData.filter((item) => item.id !== pendingDelId));
                setPendingDelId(null);
            }
            hideLoader();
        }
    }


    const cancelDelete = () => {
        setOpenActionModal(false);
        setPendingDelId(null);
    };

    const reFetchData = async () => {
        const res = await SponsorshipAPI.getAllSponsorships();
        if (res) {
            setData(res || []);
        }
        hideLoader();
    };
    

    // Applies one lifecycle change, then reloads the list: the Open/Closed badge depends on free
    // slots, which only the server knows.
    const runLifecycleChange = async (row: APISponsorshipListResponse, change: () => Promise<unknown>) => {
        setPendingId(row.id);
        showLoader();
        try {
            await change();
            const res = await SponsorshipAPI.getAllSponsorships();
            setData(res || []);
            setLifecycleError(null);
        } catch (err) {
            setLifecycleError(apiErrorMessage(err, "Could not update the sponsorship. Please try again."));
        } finally {
            setPendingId(null);
            hideLoader();
        }
    };

    const changeStatus = (row: APISponsorshipListResponse, status: SponsorshipStatus) => {
        if (status === row.status) return;
        runLifecycleChange(row, () => SponsorshipAPI.updateSponsorshipStatus(row.id, status));
    };

    const changeActive = (row: APISponsorshipListResponse) => {
        runLifecycleChange(row, () => SponsorshipAPI.updateSponsorshipActive(row.id, !row.isActive));
    };

    const handleSuccess = (updateItem: APISponsorshipListResponse) => {
        showLoader();
        setSelectedItem(updateItem);
        setData(prev =>
            prev.map(item => item.id === updateItem.id ? updateItem : item)
        );

        reFetchData();
    };

    

    return (
        <Fragment>
            <div className="max-w-full overflow-x-auto">
                {lifecycleError && (
                    <div className="mb-4">
                        <Alert variant="error" title="Update failed" message={lifecycleError} />
                        <Button variants="text" onClick={() => setLifecycleError(null)}>Dismiss</Button>
                    </div>
                )}
                <DataTable
                    columns={columns} 
                    data={data} 
                    pagination 
                    highlightOnHover 
                    striped
                />
                <Button onClick={() => handleAddNew()} style={{marginTop: '30px'}} startIcon={<CiSquarePlus size={24}/>} className="bg-primary">Add New</Button>
            </div>
            <StyledModal isFullscreen={true} title="Sponsorship Form" className="max-w-180" isOpen={openFormModal} onClose={() => setOpenFormModal(false)}>
                <SponsorshipForm 
                    initialData={selectedItem} 
                    selectOptionsData={selectOptionsData}
                    onSuccess={(item: APISponsorshipListResponse) => handleSuccess(item)}
                />
            </StyledModal>

            <StyledModal isFullscreen={false} title="Requirements List" className="min-w-125" isOpen={openReqModal} onClose={() => setOpenReqModal(false)}>
                <ul className="flex flex-col gap-4">
                    {selectedReqs.map((item: any, index) => (
                        <li key={index} className="flex items-center justify-between">
                            <span>{index + 1}. {item.fileName}</span>
                        </li>
                    ))}
                </ul>
            </StyledModal>


            <StyledModal isFullscreen={false} title="Schools List" className="min-w-125" isOpen={openSchoolsModal} onClose={() => setOpenSchoolsModal(false)}>
                <ul className="flex flex-col gap-4">
                    {selectedSchools.map((item: any, index) => (
                        <li key={index} className="flex items-center justify-between">
                            <span>{index + 1}. {item.schoolName}</span>
                        </li>
                    ))}
                </ul>
            </StyledModal>

            <ActionModal isTextCentered={true} title="Are you Sure?" className="max-w-100" isOpen={openActionModal} onClose={() => setOpenActionModal(false)}>
                <div className="text-center">
                    <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                       You will never revert this delete!
                    </p>

                    <div className="flex items-center justify-center w-full gap-6 mt-8">
                        <Button className="bg-primary" onClick={() => cancelDelete()}>
                            Cancel
                        </Button>
                        <Button className="bg-danger" onClick={() => onConfirmDelete()}>Proceed</Button>
                    </div>
                </div>
            </ActionModal>
        </Fragment>
    )
};

export default SponsorshipListing;