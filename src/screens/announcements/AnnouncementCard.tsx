import Link from "next/link";
import { AnnouncementsListProps } from "@/types";
import { FormattedDate, fileUrl } from "@/utils/helpers";
import { FiArrowRight, FiPaperclip } from "react-icons/fi";

const AnnouncementCard: React.FC<{ announcement: AnnouncementsListProps }> = ({ announcement }) => {
    const image = announcement.files.find((file) => file.mimeType?.startsWith("image/"));

    return (
        <article className="overflow-hidden rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
            {image && (
                // eslint-disable-next-line @next/next/no-img-element -- served by the API host, which next/image is not configured for
                <img src={fileUrl(image.path)} alt={image.fileName} className="max-h-80 w-full object-cover" />
            )}
            <div className="p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {announcement.date_posted && <span>{FormattedDate(announcement.date_posted)}</span>}
                    {announcement.sponsorship && (
                        <span className="rounded-sm bg-gray px-2 py-0.5 font-medium text-primary dark:bg-meta-4 dark:text-white">
                            {announcement.sponsorship.displayName}
                        </span>
                    )}
                </div>
                <h3 className="mt-2 text-title-sm font-semibold text-black dark:text-white">{announcement.title}</h3>
                {announcement.caption && <p className="mt-1 text-sm font-medium">{announcement.caption}</p>}
                <p className="mt-4 whitespace-pre-line text-sm leading-6">{announcement.content}</p>

                {announcement.files.length > 0 && (
                    <ul className="mt-4 space-y-1">
                        {announcement.files.map((file) => (
                            <li key={file.id}>
                                <a
                                    href={fileUrl(file.path)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                                >
                                    <FiPaperclip /> {file.fileName}
                                </a>
                            </li>
                        ))}
                    </ul>
                )}

                {announcement.sponsorshipId && (
                    <Link
                        href={`/sponsorship-list/recommended?apply=${encodeURIComponent(announcement.sponsorshipId)}`}
                        className="mt-5 inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-opacity-90"
                    >
                        Apply Now <FiArrowRight />
                    </Link>
                )}
            </div>
        </article>
    );
};

export default AnnouncementCard;
