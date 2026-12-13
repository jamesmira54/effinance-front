import { MenuItem, UserRole } from '@/lib/menu';
import { getCookie } from 'cookies-next';

export const getAuthToken = async () => {
    if (typeof window !== "undefined") {
      // Client-side: Use searchParams (if available) or cookies
      return (getCookie("token") || null );
    }
  
    // Server-side: Use searchParams (if available) or Next.js headers and cookies
    const { cookies, headers } = await import("next/headers");
    return ( (await headers()).get("token") || (await cookies()).get("token")?.value || null );
};


export const FormattedDate = (dateStr: string) => {
  const date = new Date(dateStr);

  // customize locale & options as you like
  const formatted = date.toLocaleDateString('en-US', {
      year:  'numeric',
      month: 'long',
      day:   'numeric',
  });

  return formatted;    
}

export const formatCurrency = (amount: number) => {

  const formatted  = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount || 0);
  

  return formatted;
}


export const filterMenuByRole = (menu: MenuItem[], role: UserRole): MenuItem[] => {
  return menu
    .filter(item => Array.isArray(item.roles) && item.roles.includes(role))
    .map(item => ({
      ...item,
      children: item.children
        ? filterMenuByRole(item.children, role)
        : undefined,
    }))
}


// COMPLETE is the pooling "accept" decision; the client calls it Accepted.
export const applicationStatusLabel = (status: string) => {
  if (!status) return '';
  if (status === 'COMPLETE') return 'Accepted';
  return status
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}


export const capitalized = (str: string) => {
  if (!str) return '';
  return str.split(' ')
            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
}


export const capitalizeAndSpace = (text: string) => {
  if (!text) return '';
  return text
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};


export const camelToCapitalized = (str: string) => {
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase());
}
/**
 * Returns `value` only when it is a same-site path, so a `redirect` parameter cannot send users off-site.
 * Backslashes and control characters are rejected because browsers drop or reinterpret them when parsing URLs.
 */
export const safeRedirectPath = (value: string | null | undefined): string | null => {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  if (/[\\\u0000-\u001F\u007F]/.test(value)) return null;
  try {
    const base = "http://same-site.invalid";
    const url = new URL(value, base);
    // Dot segments can normalize "/.//host" into "//host", so the output is checked as well as the input.
    const path = `${url.pathname}${url.search}${url.hash}`;
    if (url.origin !== base || path.startsWith("//")) return null;
    return path;
  } catch {
    return null;
  }
};

/** Absolute URL of a file the API serves from its uploads folder. */
export const fileUrl = (path: string) => `${process.env.NEXT_PUBLIC_API_URL}/${path}`;

/** Readable backend message: errorDetails string, first validator message, or the fallback. */
export const apiErrorMessage = (error: any, fallback: string): string => {
  const details = error?.response?.data?.errorDetails;
  if (typeof details === "string" && details) return details;
  const firstMessage = details?.errors?.[0]?.msg;
  return typeof firstMessage === "string" && firstMessage ? firstMessage : fallback;
};
