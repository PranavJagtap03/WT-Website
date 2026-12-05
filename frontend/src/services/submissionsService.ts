import { POLICY_LAST_UPDATED } from "../content";
import { normalizePhone } from "./normalize";

export type SubmissionType = "enquiry" | "application";
export type SubmissionCollection = "applications" | "enquiries";
export type SubmissionStatus = "New" | "Contacted" | "Visit scheduled" | "Admitted" | "Not interested";

export interface SubmissionData {
  id: string;
  collection: SubmissionCollection;
  type: SubmissionType;
  referenceNo: string;
  createdAt: string;
  status: SubmissionStatus;
  notes?: string;
  followUpDate?: string;
  parentUserId?: string;
  name?: string;
  email?: string;
  phone?: string;
  age?: string;
  branch?: string;
  message?: string;
  admissionDate?: string;
  appliedClass?: "Play Group" | "Nursery" | "Jr KG" | "Sr KG" | string;
  surname?: string;
  firstName?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | "Other" | string;
  addressLine1?: string;
  addressLine2?: string;
  contactNumber?: string;
  preferredBranch?: "Bharti Vidyapeeth" | "Ambegaon" | string;
  declarationAgreed?: boolean;
  consentAgreed?: boolean;
  consent?: boolean;
  consentVersion?: string;
  documentsChecked?: { [key: string]: boolean };
  updatedAt?: string;
}

let submissionsStore: SubmissionData[] = [];

export async function addSubmission(
  data: Omit<SubmissionData, "id" | "collection" | "referenceNo" | "createdAt" | "status">
): Promise<SubmissionData> {
  const targetCollection: SubmissionCollection =
    data.type === "application" ? "applications" : "enquiries";
  const id = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const prefix = data.type === "application" ? "GC-APP" : "GC-ENQ";
  const cleanPhone = normalizePhone(data.phone || data.contactNumber);

  const created: SubmissionData = {
    ...data,
    id,
    collection: targetCollection,
    referenceNo: `${prefix}-${id.substring(0, 8).toUpperCase()}`,
    phone: cleanPhone,
    contactNumber: cleanPhone,
    branch: data.branch || data.preferredBranch || "Bharti Vidyapeeth",
    createdAt: new Date().toISOString(),
    status: "New",
    notes: data.notes || "",
    followUpDate: data.followUpDate || "",
    consent: data.consent !== undefined ? data.consent : true,
    consentVersion: data.consentVersion || POLICY_LAST_UPDATED,
  };

  submissionsStore = [created, ...submissionsStore];
  return created;
}

export async function listSubmissions(filter?: {
  type?: SubmissionType;
  branch?: string;
  status?: SubmissionStatus | "All";
  search?: string;
}): Promise<SubmissionData[]> {
  let items = [...submissionsStore];
  if (filter?.type) items = items.filter((i) => i.type === filter.type);
  if (filter?.branch && filter.branch !== "All" && filter.branch !== "legacy") {
    items = items.filter((i) => (i.branch || "").toLowerCase().includes(filter.branch!.toLowerCase()));
  }
  if (filter?.status && filter.status !== "All") {
    items = items.filter((i) => i.status === filter.status);
  }
  return items;
}

export async function updateSubmission(
  collectionName: SubmissionCollection,
  id: string,
  updates: Partial<SubmissionData>
): Promise<void> {
  submissionsStore = submissionsStore.map((item) =>
    item.collection === collectionName && item.id === id
      ? { ...item, ...updates, updatedAt: new Date().toISOString() }
      : item
  );
}

export async function deleteSubmission(
  collectionName: SubmissionCollection,
  id: string
): Promise<void> {
  submissionsStore = submissionsStore.filter(
    (item) => !(item.collection === collectionName && item.id === id)
  );
}
