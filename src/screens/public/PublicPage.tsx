import Link from "next/link";
import PublicBanner, { PublicBannerProps } from "./PublicBanner";
import {
  FiAlertCircle,
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiDownload,
  FiEye,
  FiFileText,
  FiHelpCircle,
  FiInfo,
  FiMapPin,
  FiPaperclip,
  FiPhone,
  FiShield,
  FiUsers,
} from "react-icons/fi";
import { IconType } from "react-icons";

type StatItem = {
  label: string;
  value: string;
  icon: IconType;
  tone: string;
};

type PanelLink = {
  label: string;
  href: string;
};

export type PanelItem = {
  title: string;
  description: string;
  meta: string;
  imageUrl?: string;
  links?: PanelLink[];
  action?: PanelLink;
  /** Application status pill shown beside `meta`, e.g. "Application Open". */
  statusBadge?: {
    label: string;
    open: boolean;
  };
  /** View (new tab) and Download buttons for a file served by the API host. */
  fileActions?: {
    viewHref: string;
    downloadHref: string;
  };
};

type PublicPageProps = {
  banner?: PublicBannerProps;
  eyebrow: string;
  title: string;
  description: string;
  primaryAction?: {
    label: string;
    href: string;
  };
  stats: StatItem[];
  panels: PanelItem[];
  panelTitle?: string;
  panelLayout?: "list" | "cards";
  asideTitle: string;
  asideItems: string[];
};

export const pageContent: Record<string, PublicPageProps> = {
  home: {
    banner: { image: "home" },
    eyebrow: "Admission & Scholarship Office",
    title: "Scholarship applications, deadlines, and scholar support in one place.",
    description:
      "Track open grants, prepare required documents, read office announcements, and sign in to the portal when you are ready to submit or manage an application.",
    primaryAction: { label: "View Available Grants", href: "/available-grants" },
    stats: [
      // { label: "Open Grants", value: "12", icon: FiAward, tone: "text-primary" },
      // { label: "Upcoming Deadlines", value: "5", icon: FiCalendar, tone: "text-warning" },
      // { label: "Published Forms", value: "18", icon: FiFileText, tone: "text-meta-5" },
      // { label: "Active Scholars", value: "426", icon: FiUsers, tone: "text-success" },
    ],
    // Filled at request time with the newest public sponsorships.
    panels: [],
    asideTitle: "Quick Actions",
    asideItems: [
      "Review eligibility requirements before applying.",
      "Download clearance and appeal forms.",
      "Prepare scanned copies for portal submission.",
      "Contact the campus desk for application issues.",
    ],
  },
  grants: {
    banner: { image: "grants", href: "/login" },
    eyebrow: "Available Grants",
    title: "Directory of open scholarship programs.",
    description:
      "Browse scholarship opportunities, eligibility windows, funding categories, and document requirements before starting your portal application.",
    primaryAction: { label: "Portal Login", href: "/login" },
    panelTitle: "Recently Posted Sponsorships",
    stats: [

    ],
    panels: [
      {
        title: "Academic Excellence Grant",
        description: "For applicants with strong academic standing and complete school records.",
        meta: "Open until July 15, 2026",
      },
      {
        title: "Need-Based Tuition Support",
        description: "Financial assistance for qualified students with household income review.",
        meta: "Open until July 30, 2026",
      },
      {
        title: "Continuing Scholar Renewal",
        description: "Renewal path for existing scholars with updated grades and requirements.",
        meta: "Open until July 5, 2026",
      },
    ],
    asideTitle: "Program Checklist",
    asideItems: [
      "Confirm eligibility and grade requirements.",
      "Check renewal or new-applicant category.",
      "Prepare income, enrollment, and identification documents.",
      "Submit before the posted deadline.",
    ],
  },
  forms: {
    banner: { image: "forms", href: "/available-grants" },
    eyebrow: "Document Forms",
    title: "Printable clearance, certificate, and appeal forms.",
    description:
      "Download the official forms used for application validation, clearance requests, scholar certificates, and scholarship appeals.",
    primaryAction: { label: "Open Help Guide", href: "/help-faqs" },
    stats: [
      // { label: "Clearance Forms", value: "5", icon: FiFileText, tone: "text-primary" },
      // { label: "Certificates", value: "4", icon: FiDownload, tone: "text-meta-5" },
      // { label: "Appeal Forms", value: "3", icon: FiInfo, tone: "text-warning" },
      // { label: "Guides", value: "6", icon: FiHelpCircle, tone: "text-success" },
    ],
    // Filled at request time from the backend's /resources list.
    panels: [],
    asideTitle: "Before Printing",
    asideItems: [
      "Use the latest posted version only.",
      "Print on clean short bond paper unless noted.",
      "Attach supporting documents before submission.",
      "Keep a personal copy of every signed form.",
    ],
  },
  announcements: {
    banner: { image: "announcements" },
    eyebrow: "Announcements",
    title: "Admission news, qualifiers lists, and renewal dates.",
    description:
      "Read public advisories from the Admission and Scholarship Office, including qualifier postings, schedule changes, and renewal reminders.",
    primaryAction: { label: "Get Support", href: "/contact-support" },
    panelTitle: "Recently Posted Announcements",
    stats: [
      // { label: "News Posts", value: "9", icon: FiInfo, tone: "text-primary" },
      // { label: "Qualifiers Lists", value: "3", icon: FiUsers, tone: "text-success" },
      // { label: "Renewal Notices", value: "5", icon: FiCalendar, tone: "text-meta-5" },
      // { label: "Urgent Updates", value: "2", icon: FiAlertCircle, tone: "text-warning" },
    ],
    panels: [
      {
        title: "Initial Qualifiers Posted",
        description: "Shortlisted applicants for the current scholarship cycle are now available.",
        meta: "Posted: June 29, 2026",
      },
      {
        title: "Renewal Schedule Released",
        description: "Continuing scholars may submit renewal requirements through the portal.",
        meta: "Posted: June 24, 2026",
      },
      {
        title: "Application Desk Extended Hours",
        description: "The campus desk will accept document concerns during extended office hours.",
        meta: "Posted: June 18, 2026",
      },
    ],
    asideTitle: "Announcement Types",
    asideItems: [
      "Admission and screening updates.",
      "Scholarship qualifier lists.",
      "Renewal and document deadlines.",
      "Office hours and campus advisories.",
    ],
  },
  help: {
    banner: { image: "home" },
    eyebrow: "Scholarship & Grant-Aid Help",
    title: "Frequently Asked Questions",
    description:
      "General questions and guidance for all available scholarships and grant-aid programs.",
    primaryAction: { label: "Contact Support", href: "/contact-support" },
    stats: [
      // { label: "Eligibility Areas", value: "4", icon: FiBookOpen, tone: "text-primary" },
      // { label: "FAQs", value: "9", icon: FiHelpCircle, tone: "text-meta-5" },
      // { label: "Application Steps", value: "3", icon: FiCheckCircle, tone: "text-success" },
      // { label: "Support Channels", value: "3", icon: FiPhone, tone: "text-warning" },
    ],
    panelTitle: "Frequently Asked Questions",
    panels: [
      {
        title: "Who is qualified to apply?",
        description: "Eligibility depends on the specific sponsor, but most evaluate applicants in four key areas:\n\nAcademic Standing: Many merit scholarships require a minimum grade average or GPA, such as a GWA of 93% or higher for programs like the CHED Merit Scholarship.\n\nFinancial Need: Need-based grants require proof that your family's annual gross income falls below a set threshold, such as ₱500,000 or less.\n\nDemographic Profile: Certain scholarships target specific sectors, including first-generation college students, indigenous communities, or residents of specific regions.\n\nField of Study: Many government programs are restricted to designated priority courses, such as STEM majors for DOST or specified regional priority courses for CHED.",
        meta: "Eligibility",
      },
      {
        title: "How do I apply?",
        description: "The process generally follows these structured steps:\n\nStep 1: Choose your desired scholarship or grant-aid program from the posted grants.\nStep 2: Make sure that you are pre-qualified based on the program criteria.\nStep 3: Submit all required documents completely and on time.",
        meta: "Application",
      },
      {
        title: "What documents are required?",
        description: "While specific lists vary, standard applications require:\n\n1. Academic Records: A certified true copy of your latest Report Card (Form 138/SF9), Transcript of Records, or Certificate of GWA.\n2. Proof of Income: Your parents' latest Income Tax Return (ITR), BIR Certificate of Tax Exemption, or a social case study from the DSWD.\n3. Identity Documents: A PSA Birth Certificate and a valid Student ID.\n4. Good Conduct: A Certificate of Good Moral Character from your previous school.",
        meta: "Requirements",
      },
      {
        title: "Can I apply for more than one scholarship?",
        description: "It depends. Some sponsors do not permit recipients to receive other financial assistance simultaneously and may require a Certificate of Non-Enjoyment or Non-Availment of another scholarship. You are encouraged to apply for multiple external or private scholarships to maximize your chances. However, if you qualify for multiple programs, you must choose which grant to accept and formally waive the others.",
        meta: "Multiple Grants",
      },
      {
        title: "What happens if my grades drop?",
        description: "Academic Probation: Most programs grant a one-semester probationary or grace period to allow you to recover your academic standing. During this time, your financial privileges may continue or be temporarily held.\n\nSuspension or Termination: If you fail to meet the required academic standards after the probationary period, or incur failing, incomplete, or dropped grades, your scholarship privileges may be suspended or permanently revoked.",
        meta: "Academic Standing",
      },
      {
        title: "Do I ever have to pay scholarship money back?",
        description: "Generally, grant-aid and scholarships are classified as gift aid and do not require repayment. However, you may be legally obligated to refund the total disbursed amount if you breach the terms of your scholarship agreement.",
        meta: "Repayment",
      },
      {
        title: "Is there a return-of-service requirement?",
        description: "Yes. Several government and specialized institutional scholarships require a mandatory Return Service Agreement (RSA) as a condition of receiving the grant. Under this contract, you are legally obligated to work within the country, often in your specific field of study, upon graduation.",
        meta: "Service Agreement",
      },
      {
        title: "Can I shift courses or transfer to another university?",
        description: "Generally, shifting courses or transferring institutions is restricted and requires prior written clearance from the scholarship provider.\n\nApproved Transfer or Shifting: If permitted, you must shift only to another approved priority course or transfer to an accredited institution of equal or higher standing.\n\nUnauthorized Shifting: Changing your program or school without official approval constitutes a breach of contract. This may result in immediate termination of your grant and require you to refund previously disbursed funds.",
        meta: "Transfer & Shifting",
      },
      {
        title: "What happens if I need to take a Leave of Absence (LOA)?",
        description: "If you must temporarily suspend your studies due to health, family emergencies, or other valid reasons, formally apply for an LOA with both your university and scholarship sponsor.\n\nSuspension of Grant: During an approved LOA, your scholarship benefits and stipends will be temporarily suspended.\n\nResumption: When you officially return and enroll, submit a formal reinstatement letter with supporting documents, such as medical clearance, to reactivate your grant. An unapproved leave will result in automatic forfeiture of the scholarship.",
        meta: "Leave of Absence",
      },
    ],
    asideTitle: "Important Reminders",
    asideItems: [
      "Eligibility and requirements vary by scholarship sponsor.",
      "Review the official program criteria before applying.",
      "Secure written approval before shifting, transferring, or taking leave.",
      "Refer to your scholarship agreement for binding terms and obligations.",
    ],
  },
  about: {
    eyebrow: "About Us",
    title: "Admission & Scholarship Office overview.",
    description:
      "The office manages scholarship screening, application validation, grant coordination, scholar records, and renewal support across campus programs.",
    primaryAction: { label: "View Announcements", href: "/public-announcements" },
    stats: [
      // { label: "Grant Categories", value: "4", icon: FiAward, tone: "text-primary" },
      // { label: "Office Services", value: "9", icon: FiInfo, tone: "text-meta-5" },
      // { label: "Campus Partners", value: "7", icon: FiUsers, tone: "text-success" },
      // { label: "Support Desk", value: "1", icon: FiMapPin, tone: "text-warning" },
    ],
    panels: [
      {
        title: "Scholarship Administration",
        description: "Coordinates eligibility screening, ranking workflows, and award documentation.",
        meta: "Core service",
      },
      {
        title: "Application Assistance",
        description: "Supports applicants with portal access, document questions, and submission concerns.",
        meta: "Student service",
      },
      {
        title: "Renewal Monitoring",
        description: "Guides continuing scholars through updates, requirements, and renewal schedules.",
        meta: "Scholar service",
      },
    ],
    asideTitle: "Office Focus",
    asideItems: [
      "Transparent scholarship processing.",
      "Reliable application and renewal guidance.",
      "Accessible public information.",
      "Secure portal support for scholars and staff.",
    ],
  },
  contact: {
    eyebrow: "Contact & Support",
    title: "Campus desk location, hotlines, and support emails.",
    description:
      "Reach the Admission and Scholarship Office for document concerns, portal access, deadline questions, and grant application support.",
    primaryAction: { label: "Portal Login", href: "/login" },
    stats: [
      // { label: "Campus Desk", value: "Rm 102", icon: FiMapPin, tone: "text-primary" },
      // { label: "Hotline", value: "215", icon: FiPhone, tone: "text-success" },
      // { label: "Email Queues", value: "2", icon: FiInfo, tone: "text-meta-5" },
      // { label: "Office Days", value: "Mon-Fri", icon: FiCalendar, tone: "text-warning" },
    ],
    panels: [
      {
        title: "Campus Desk",
        description: "Administration Building, Room 102, Scholarship Assistance Counter.",
        meta: "8:00 AM to 5:00 PM",
      },
      {
        title: "Hotline",
        description: "(02) 8123-4567 local 215 for application and document concerns.",
        meta: "Office hours only",
      },
      {
        title: "Support Email",
        description: "scholarships@efinas.edu for application, renewal, and portal questions.",
        meta: "Response within 1-2 office days",
      },
    ],
    asideTitle: "Best For",
    asideItems: [
      "Deadline and schedule clarification.",
      "Document validation concerns.",
      "Portal account access support.",
      "Grant eligibility questions.",
    ],
  },
  privacy: {
    eyebrow: "Privacy & Terms",
    title: "Data privacy policy and scholarship guidelines.",
    description:
      "Review how applicant information is handled and the public guidelines that govern scholarship application, screening, award, and renewal processes.",
    primaryAction: { label: "Read FAQs", href: "/help-faqs" },
    stats: [
      // { label: "Privacy Notices", value: "3", icon: FiShield, tone: "text-primary" },
      // { label: "Guidelines", value: "6", icon: FiFileText, tone: "text-meta-5" },
      // { label: "Review Steps", value: "4", icon: FiCheckCircle, tone: "text-success" },
      // { label: "Appeal Window", value: "7 days", icon: FiCalendar, tone: "text-warning" },
    ],
    panels: [
      {
        title: "Applicant Data Use",
        description: "Submitted information is used for eligibility review, verification, award processing, and scholar records.",
        meta: "Privacy policy",
      },
      {
        title: "Scholarship Guidelines",
        description: "Applicants must submit accurate information and complete all grant-specific requirements.",
        meta: "Program terms",
      },
      {
        title: "Appeals and Corrections",
        description: "Applicants may request correction or reconsideration within the published appeal period.",
        meta: "Office guideline",
      },
    ],
    asideTitle: "Key Notes",
    asideItems: [
      "Keep portal credentials private.",
      "Submit only accurate and complete information.",
      "Follow posted grant deadlines.",
      "Use official office channels for appeals.",
    ],
  },
};

const PublicPage = ({
  banner,
  eyebrow,
  title,
  description,
  primaryAction,
  stats,
  panels,
  panelTitle,
  panelLayout = "list",
  asideTitle,
  asideItems,
}: PublicPageProps) => {
  const isCards = panelLayout === "cards";
  return (
    <div>
      <section className="border-b border-stroke bg-white dark:border-strokedark dark:bg-boxdark">
        {banner && <PublicBanner {...banner} />}
        <div className="mx-auto grid max-w-screen-2xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:py-14 2xl:px-10">
          <div>
            <span className="inline-flex rounded-sm bg-gray px-3 py-1 text-sm font-medium text-primary dark:bg-meta-4 dark:text-white">
              {eyebrow}
            </span>
            <h1 className="mt-5 max-w-4xl text-title-md2 font-bold text-black dark:text-white sm:text-title-xl lg:text-title-xxl">
              {title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-body dark:text-bodydark">
              {description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {primaryAction && (
                <Link
                  href={primaryAction.href}
                  className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-opacity-90"
                >
                  {primaryAction.label}
                  <FiArrowRight />
                </Link>
              )}
              <Link
                href="/login"
                className="inline-flex items-center rounded-sm border border-stroke bg-white px-5 py-3 text-sm font-semibold text-black shadow-card transition hover:border-primary hover:text-primary dark:border-strokedark dark:bg-boxdark dark:text-white"
              >
                Portal Login
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {stats.slice(0, 2).map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-sm border border-stroke bg-whiten p-5 shadow-default dark:border-strokedark dark:bg-boxdark-2"
                >
                  <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
                    <Icon size={22} className={stat.tone} />
                  </div>
                  <p className="mt-4 text-title-md font-bold text-black dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-sm font-medium">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-2xl px-4 py-8 md:px-6 2xl:px-10">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-sm border border-stroke bg-white px-6 py-5 shadow-default dark:border-strokedark dark:bg-boxdark"
              >
                <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
                  <Icon size={22} className={stat.tone} />
                </div>
                <div className="mt-4">
                  <h2 className="text-title-md font-bold text-black dark:text-white">
                    {stat.value}
                  </h2>
                  <p className="text-sm font-medium">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="rounded-sm border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
            <h2 className="text-title-sm font-semibold text-black dark:text-white">
              {panelTitle || "Latest Information"}
            </h2>
            <div
              className={
                isCards
                  ? "mt-5 flex flex-col gap-6"
                  : "mt-5 divide-y divide-stroke dark:divide-strokedark"
              }
            >
              {panels.map((panel, index) => (
                <article
                  key={`${panel.title}-${index}`}
                  className={
                    isCards
                      ? "overflow-hidden rounded-sm border border-stroke dark:border-strokedark"
                      : "py-5 first:pt-0 last:pb-0"
                  }
                >
                  {panel.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- served by the API host, which next/image is not configured for
                    <img src={panel.imageUrl} alt={panel.title} className="max-h-80 w-full object-cover" />
                  )}
                  <div className={isCards ? "p-5" : undefined}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="font-semibold text-black dark:text-white">
                          {panel.title}
                        </h3>
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-body dark:text-bodydark">
                          {panel.description}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 flex-wrap gap-2">
                        {panel.statusBadge && (
                          <span
                            className={`inline-flex rounded-sm px-3 py-1 text-xs font-semibold ${
                              panel.statusBadge.open ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                            }`}
                          >
                            {panel.statusBadge.label}
                          </span>
                        )}
                        <span className="inline-flex rounded-sm bg-gray px-3 py-1 text-xs font-medium text-primary dark:bg-meta-4 dark:text-white">
                          {panel.meta}
                        </span>
                      </div>
                    </div>
                    {panel.links && panel.links.length > 0 && (
                      <ul className="mt-4 space-y-1">
                        {panel.links.map((link) => (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <FiPaperclip /> {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    {panel.fileActions && (
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href={panel.fileActions.viewHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${panel.title}`}
                          className="inline-flex items-center gap-2 rounded-sm border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                        >
                          <FiEye />
                          View
                        </a>
                        <a
                          href={panel.fileActions.downloadHref}
                          aria-label={`Download ${panel.title}`}
                          className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-opacity-90"
                        >
                          <FiDownload />
                          Download
                        </a>
                      </div>
                    )}
                    {panel.action && (
                      <Link
                        href={panel.action.href}
                        className="mt-4 inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-opacity-90"
                      >
                        {panel.action.label}
                        <FiArrowRight />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="rounded-sm border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
            <h2 className="text-title-sm font-semibold text-black dark:text-white">
              {asideTitle}
            </h2>
            <div className="mt-5 space-y-4">
              {asideItems.map((item) => (
                <p key={item} className="flex gap-3 text-sm leading-6">
                  <FiCheckCircle className="mt-1 flex-shrink-0 text-success" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default PublicPage;
