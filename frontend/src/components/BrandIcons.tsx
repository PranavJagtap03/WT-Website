import { SVGProps } from "react";

export interface BrandIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
  color?: string;
}

/**
 * Official WhatsApp Brand Logo (#25D366)
 * Sourced directly from official Simple Icons / WhatsApp brand vector asset.
 * Unmodified geometry: speech bubble with telephone handset.
 */
export function WhatsAppIcon({
  size = 20,
  className = "",
  color = "#25D366",
  ...props
}: BrandIconProps) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      fill={color}
      className={className}
      aria-hidden="true"
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle" }}
      {...props}
    >
      <title>WhatsApp</title>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967c-.273-.099-.471-.148-.67.15c-.197.297-.767.966-.94 1.164c-.173.199-.347.223-.644.075c-.297-.15-1.255-.463-2.39-1.475c-.883-.788-1.48-1.761-1.653-2.059c-.173-.297-.018-.458.13-.606c.134-.133.298-.347.446-.52s.198-.298.298-.497c.099-.198.05-.371-.025-.52s-.669-1.612-.916-2.207c-.242-.579-.487-.5-.669-.51a13 13 0 0 0-.57-.01c-.198 0-.52.074-.792.372c-.272.297-1.04 1.016-1.04 2.479c0 1.462 1.065 2.875 1.213 3.074s2.096 3.2 5.077 4.487c.709.306 1.262.489 1.694.625c.712.227 1.36.195 1.871.118c.571-.085 1.758-.719 2.006-1.413s.248-1.289.173-1.413c-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214l-3.741.982l.998-3.648l-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884c2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.82 11.82 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.9 11.9 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413" />
    </svg>
  );
}

/**
 * Official Google Maps Pin Logo
 * Multi-path vector containing the authentic 5-segment Google brand color scheme.
 * Unmodified geometry: red top, yellow/green curves, blue center/stem.
 */
export function GoogleMapsIcon({
  size = 20,
  className = "",
  ...props
}: BrandIconProps) {
  return (
    <svg
      role="img"
      viewBox="0 0 92.3 132.3"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle" }}
      {...props}
    >
      <title>Google Maps</title>
      {/* Blue Top-Left Wing */}
      <path fill="#1a73e8" d="M60.2 2.2C55.8.8 51 0 46.1 0 32 0 19.3 6.4 10.8 16.5l21.8 18.3L60.2 2.2z" />
      {/* Red Top-Right/Outer Curve */}
      <path fill="#ea4335" d="M10.8 16.5C4.1 24.5 0 34.9 0 46.1c0 8.7 1.7 15.7 4.6 22l28-33.3-21.8-18.3z" />
      {/* Blue Center Circle Segment */}
      <path fill="#4285f4" d="M46.2 28.5c9.8 0 17.7 7.9 17.7 17.7 0 4.3-1.6 8.3-4.2 11.4 0 0 13.9-16.6 27.5-32.7-5.6-10.8-15.3-19-27-22.7L32.6 34.8c3.3-3.8 8.1-6.3 13.6-6.3" />
      {/* Yellow Bottom-Left Segment */}
      <path fill="#fbbc04" d="M46.2 63.8c-9.8 0-17.7-7.9-17.7-17.7 0-4.3 1.5-8.3 4.1-11.3l-28 33.3c4.8 10.6 12.8 19.2 21 29.9l34.1-40.5c-3.3 3.9-8.1 6.3-13.5 6.3" />
      {/* Green Tail Segment */}
      <path fill="#34a853" d="M59.1 109.2c15.4-24.1 33.3-35 33.3-63 0-7.7-1.9-14.9-5.2-21.3L25.6 98c2.6 3.4 5.3 7.3 7.9 11.3 9.4 14.5 6.8 23.1 12.8 23.1s3.4-8.7 12.8-23.2" />
    </svg>
  );
}

/**
 * Normalizes phone numbers to 10-digit Indian mobile format and generates tel: link: tel:+91<10-digits>
 */
export function formatTelLink(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  const num10 = digits.length > 10 ? digits.slice(-10) : digits;
  return `tel:+91${num10}`;
}

/**
 * Strips non-digits, ensures 91 country code, and constructs official WhatsApp link with prefilled branch inquiry message.
 * Format: https://wa.me/91<10-digit number>?text=Hello,%20I%20would%20like%20to%20know%20about%20admissions%20at%20Genius%20Champ's%20Pre-School,%20<branch%20name>%20branch.
 */
export function formatBranchWhatsAppLink(whatsappNumber: string, branchName: string): string {
  const digits = (whatsappNumber || "").replace(/\D/g, "");
  const num10 = digits.length > 10 ? digits.slice(-10) : digits;
  const message = `Hello, I would like to know about admissions at Genius Champ's Pre-School, ${branchName} branch.`;
  return `https://wa.me/91${num10}?text=${encodeURIComponent(message)}`;
}

/**
 * Constructs official WhatsApp link for contacting applicant/parent from Admin Dashboard.
 */
export function formatApplicantWhatsAppLink(phone: string, referenceNo?: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  const num10 = digits.length > 10 ? digits.slice(-10) : digits;
  const message = referenceNo
    ? `Hello! Greeting from Genius Champ's Pre-School regarding admission ref ${referenceNo}.`
    : `Hello! Greeting from Genius Champ's Pre-School regarding your admission enquiry.`;
  return `https://wa.me/91${num10}?text=${encodeURIComponent(message)}`;
}

/**
 * Constructs direct Gmail web compose link for the official school email.
 * Opens compose window directly in Gmail (browser / app) with prefilled to & subject.
 */
export function formatGmailComposeLink(
  email: string,
  subject = "Enquiry - Genius Champ's Pre-School, Pune"
): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}`;
}
