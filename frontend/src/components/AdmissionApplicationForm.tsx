import { FormEvent, useId, useState } from "react";
import { FileText } from "lucide-react";
import { content as c, POLICY_LAST_UPDATED } from "../content";
import { addSubmission } from "../services/submissionsService";
import { normalizePhone, isValidIndianMobile } from "../services/normalize";
import { formatTelLink, formatBranchWhatsAppLink } from "./BrandIcons";

export function AdmissionApplicationForm({ onSuccess }: { onSuccess?: (refNo: string) => void }) {
  const formId = useId();
  const todayStr = new Date().toISOString().split("T")[0];

  const [classChoice, setClassChoice] = useState<string>("Play Group");
  const [surname, setSurname] = useState("");
  const [firstName, setFirstName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [preferredBranch, setPreferredBranch] = useState("Bharti Vidyapeeth");
  const [declarationAgreed, setDeclarationAgreed] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Soft warning if child age doesn't match selected class
  const getAgeWarning = (): string | null => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - birthDate.getFullYear();
    const m = now.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) {
      age--;
    }

    const expectedRange: Record<string, [number, number]> = {
      "Play Group": [3, 4],
      "Nursery": [4, 5],
      "Jr KG": [5, 6],
      "Sr KG": [6, 7],
    };

    const range = expectedRange[classChoice];
    if (range && (age < range[0] || age > range[1])) {
      return `Note: Standard age for ${classChoice} is ${range[0]}–${range[1]} years (child appears to be ~${age} yrs). School administration will review during consultation.`;
    }
    return null;
  };

  const ageWarning = getAgeWarning();

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!classChoice) nextErrors.classChoice = "Please select a class.";
    if (!surname.trim()) nextErrors.surname = "Surname is required.";
    if (!firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!fatherName.trim()) nextErrors.fatherName = "Father name is required.";
    if (!motherName.trim()) nextErrors.motherName = "Mother name is required.";

    if (!dob) {
      nextErrors.dob = "Date of birth is required.";
    } else {
      const birth = new Date(dob);
      const today = new Date();
      if (birth > today) {
        nextErrors.dob = "Date of birth cannot be in the future.";
      }
    }

    if (!gender) nextErrors.gender = "Please select a gender.";
    if (!addressLine1.trim()) nextErrors.addressLine1 = "Address line 1 is required.";
    if (!addressLine2.trim()) nextErrors.addressLine2 = "Address line 2 (City / Pincode / Area) is required.";

    const digitsOnly = normalizePhone(contactNumber);
    if (!digitsOnly) {
      nextErrors.contactNumber = "Contact number is required.";
    } else if (!isValidIndianMobile(digitsOnly)) {
      nextErrors.contactNumber = "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
    }

    if (!preferredBranch) nextErrors.preferredBranch = "Please choose a preferred branch.";
    if (!declarationAgreed) nextErrors.declarationAgreed = "Please confirm the declaration to proceed.";
    if (!consentAgreed) nextErrors.consentAgreed = "Please tick the box to continue.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Spam honeypot silently ignored
    if (honeypot) {
      setSubmittedRef("GC-APP-TEST-0000");
      return;
    }

    if (!validate()) {
      // Smooth scroll to first error
      const firstErrorEl = document.querySelector(".admission-form__error");
      firstErrorEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);
    try {
      const normPhone = normalizePhone(contactNumber);
      const created = await addSubmission({
        type: "application",
        admissionDate: todayStr,
        appliedClass: classChoice,
        surname: surname.trim(),
        firstName: firstName.trim(),
        fatherName: fatherName.trim(),
        motherName: motherName.trim(),
        dateOfBirth: dob,
        gender,
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        contactNumber: normPhone,
        preferredBranch,
        declarationAgreed,
        consentAgreed,
        consent: true,
        consentVersion: POLICY_LAST_UPDATED,
        // Common convenience fields for unified list
        name: `${firstName.trim()} ${surname.trim()} (Father: ${fatherName.trim()})`,
        phone: normPhone,
        branch: preferredBranch,
      });

      setSubmittedRef(created.referenceNo);
      if (onSuccess) onSuccess(created.referenceNo);
    } catch (err) {
      console.error("Submission failed", err);
      setSubmitError("We couldn't send your form. Please try again or call/WhatsApp the branch");
      // Keep typed data in memory (do not reset form state)
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="admission-success-card" role="alert">
        <div className="admission-success-badge">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <h2>Application Submitted Successfully!</h2>
        <p className="admission-success-subtitle">
          Thank you for applying to <strong>Genius Champ's Pre-School</strong>. We are thrilled to welcome your child into our learning family.
        </p>

        <div className="admission-ref-pill">
          <span>Application Reference Number:</span>
          <strong>{submittedRef}</strong>
        </div>

        <div className="admission-next-steps">
          <h4>Required Documents to Submit at School Admission Desk:</h4>
          <ul>
            <li>
              <strong>A) 5 passport size photos</strong> of the candidate
            </li>
            <li>
              <strong>B) Birth certificate</strong> (photocopy)
            </li>
          </ul>
          <p className="admission-next-note">
            Our admissions team from the <strong>{preferredBranch}</strong> branch will contact you soon at <strong>+91 {contactNumber}</strong> to schedule your campus visit and document verification.
          </p>
        </div>

        <button
          type="button"
          className="button button--secondary"
          onClick={() => {
            setSubmittedRef(null);
            setSurname("");
            setFirstName("");
            setFatherName("");
            setMotherName("");
            setDob("");
            setGender("");
            setAddressLine1("");
            setAddressLine2("");
            setContactNumber("");
            setDeclarationAgreed(false);
            setConsentAgreed(false);
            setErrors({});
          }}
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  return (
    <div className="admission-form-wrapper">
      <div className="admission-form-card">
        {/* Paper Form Header */}
        <div className="admission-form-header">
          <img src={c.brand.logo} alt="School Logo" className="admission-form-header__logo" />
          <div className="admission-form-header__title">
            <span className="admission-form-header__foundation">EDUKIDS FOUNDATION'S</span>
            <h3>Genius Champ's Pre-School</h3>
            <p>Bharti Vidyapeeth (Katraj) • Ambegaon | Pune</p>
            <div className="admission-form-header__pill">ONLINE ADMISSION APPLICATION FORM</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="admission-form">
          {/* Honeypot for spam bots */}
          <div style={{ display: "none" }} aria-hidden="true">
            <input
              type="text"
              name="hp_field"
              tabIndex={-1}
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              autoComplete="off"
            />
          </div>

          {/* Top Row: Admission Date & Class */}
          <div className="admission-form-row admission-form-row--two">
            <div className="admission-form-group">
              <label htmlFor={`${formId}-date`}>Admission Date</label>
              <input
                id={`${formId}-date`}
                type="text"
                value={todayStr}
                readOnly
                className="admission-form-input admission-form-input--readonly"
              />
            </div>

            <div className="admission-form-group">
              <label htmlFor={`${formId}-class`}>
                Class <span className="req">*</span>
              </label>
              <select
                id={`${formId}-class`}
                value={classChoice}
                onChange={(e) => setClassChoice(e.target.value)}
                className={`admission-form-select ${errors.classChoice ? "is-invalid" : ""}`}
              >
                <option value="Play Group">Play Group (3–4 years)</option>
                <option value="Nursery">Nursery (4–5 years)</option>
                <option value="Jr KG">Jr KG (5–6 years)</option>
                <option value="Sr KG">Sr KG (6–7 years)</option>
              </select>
              {errors.classChoice && <span className="admission-form__error">{errors.classChoice}</span>}
            </div>
          </div>

          {/* Candidate Name: 3 parts */}
          <div className="admission-form-section">
            <span className="admission-form-section__number">1.</span>
            <label className="admission-form-section__label">
              Name of Candidate <span className="req">*</span>
            </label>
            <div className="admission-form-row admission-form-row--three">
              <div className="admission-form-group">
                <input
                  type="text"
                  placeholder="Surname *"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  className={`admission-form-input ${errors.surname ? "is-invalid" : ""}`}
                />
                {errors.surname && <span className="admission-form__error">{errors.surname}</span>}
              </div>

              <div className="admission-form-group">
                <input
                  type="text"
                  placeholder="First Name *"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={`admission-form-input ${errors.firstName ? "is-invalid" : ""}`}
                />
                {errors.firstName && <span className="admission-form__error">{errors.firstName}</span>}
              </div>

              <div className="admission-form-group">
                <input
                  type="text"
                  placeholder="Father Name *"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className={`admission-form-input ${errors.fatherName ? "is-invalid" : ""}`}
                />
                {errors.fatherName && <span className="admission-form__error">{errors.fatherName}</span>}
              </div>
            </div>
          </div>

          {/* Mother Name */}
          <div className="admission-form-group">
            <label htmlFor={`${formId}-mother`}>
              Mother Name <span className="req">*</span>
            </label>
            <input
              id={`${formId}-mother`}
              type="text"
              placeholder="Mother's Full Name"
              value={motherName}
              onChange={(e) => setMotherName(e.target.value)}
              className={`admission-form-input ${errors.motherName ? "is-invalid" : ""}`}
            />
            {errors.motherName && <span className="admission-form__error">{errors.motherName}</span>}
          </div>

          {/* DOB & Gender */}
          <div className="admission-form-row admission-form-row--two">
            <div className="admission-form-group">
              <label htmlFor={`${formId}-dob`}>
                2. Date of Birth <span className="req">*</span>
              </label>
              <input
                id={`${formId}-dob`}
                type="date"
                max={todayStr}
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className={`admission-form-input ${errors.dob ? "is-invalid" : ""}`}
              />
              {errors.dob && <span className="admission-form__error">{errors.dob}</span>}
              {ageWarning && !errors.dob && (
                <span className="admission-form__warning">{ageWarning}</span>
              )}
            </div>

            <div className="admission-form-group">
              <label>
                3. Gender <span className="req">*</span>
              </label>
              <div className="admission-gender-radios">
                {["Male", "Female", "Other"].map((item) => (
                  <label key={item} className="admission-gender-label">
                    <input
                      type="radio"
                      name="gender"
                      value={item}
                      checked={gender === item}
                      onChange={(e) => setGender(e.target.value)}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              {errors.gender && <span className="admission-form__error">{errors.gender}</span>}
            </div>
          </div>

          {/* Address 2 lines */}
          <div className="admission-form-group">
            <label htmlFor={`${formId}-address1`}>
              4. Address <span className="req">*</span>
            </label>
            <input
              id={`${formId}-address1`}
              type="text"
              placeholder="Line 1: Flat/House No., Building, Street Name *"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              className={`admission-form-input ${errors.addressLine1 ? "is-invalid" : ""}`}
            />
            {errors.addressLine1 && <span className="admission-form__error">{errors.addressLine1}</span>}

            <input
              id={`${formId}-address2`}
              type="text"
              placeholder="Line 2: Area / Landmark, City & Pincode *"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              className={`admission-form-input ${errors.addressLine2 ? "is-invalid" : ""}`}
              style={{ marginTop: "10px" }}
            />
            {errors.addressLine2 && <span className="admission-form__error">{errors.addressLine2}</span>}
          </div>

          {/* Contact / WhatsApp & Branch */}
          <div className="admission-form-row admission-form-row--two">
            <div className="admission-form-group">
              <label htmlFor={`${formId}-contact`}>
                5. Father/Mother Contact / WhatsApp Number <span className="req">*</span>
              </label>
              <div className="admission-phone-wrapper">
                <span className="admission-phone-prefix">+91</span>
                <input
                  id={`${formId}-contact`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={10}
                  placeholder="9876543210"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className={`admission-form-input ${errors.contactNumber ? "is-invalid" : ""}`}
                />
              </div>
              {errors.contactNumber && <span className="admission-form__error">{errors.contactNumber}</span>}
            </div>

            <div className="admission-form-group">
              <label htmlFor={`${formId}-branch`}>
                Preferred Branch <span className="req">*</span>
              </label>
              <select
                id={`${formId}-branch`}
                value={preferredBranch}
                onChange={(e) => setPreferredBranch(e.target.value)}
                className="admission-form-select"
              >
                {c.branches.items.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.displayLabel} Branch
                  </option>
                ))}
              </select>
              {errors.preferredBranch && <span className="admission-form__error">{errors.preferredBranch}</span>}
            </div>
          </div>

          {/* Info Box for Documents to Submit (not upload) */}
          <div className="admission-docs-box">
            <div className="admission-docs-box__icon">
              <FileText size={20} color="var(--sky-dark)" />
            </div>
            <div className="admission-docs-box__content">
              <strong>Documents to submit at admission:</strong>
              <div className="admission-docs-box__items">
                <span>A) 5 passport size photos</span>
                <span>B) Birth certificate (photocopy)</span>
              </div>
            </div>
          </div>

          {/* Declarations */}
          <div className="admission-checkboxes">
            <label className="admission-checkbox-label">
              <input
                type="checkbox"
                checked={declarationAgreed}
                onChange={(e) => setDeclarationAgreed(e.target.checked)}
              />
              <span>
                I hereby declare that the above information given is correct. (Application form of my ward). <span className="req">*</span>
              </span>
            </label>
            {errors.declarationAgreed && (
              <span className="admission-form__error">{errors.declarationAgreed}</span>
            )}

            <label className="admission-checkbox-label">
              <input
                type="checkbox"
                checked={consentAgreed}
                onChange={(e) => setConsentAgreed(e.target.checked)}
              />
              <span>
                I agree that the school may contact me and store this information for admission purposes as described in the{" "}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                  Privacy Policy
                </a>
                . I am the parent or legal guardian of the child. <span className="req">*</span>
              </span>
            </label>
            {errors.consentAgreed && (
              <span className="admission-form__error">{errors.consentAgreed}</span>
            )}
          </div>

          {/* Submit Action */}
          <div className="admission-form-actions">
            <button
              type="submit"
              disabled={isSubmitting}
              className="button button--primary admission-submit-btn"
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-inline" /> Submitting...
                </>
              ) : (
                <>Submit Online Admission Application →</>
              )}
            </button>
          </div>

          {submitError && (
            <div
              className="admission-error-fallback"
              role="alert"
              style={{
                marginTop: "16px",
                padding: "16px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "10px",
                color: "#991b1b",
              }}
            >
              <p style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 700 }}>
                {submitError}
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {c.branches.items.map((b) => (
                  <div key={b.id} style={{ display: "flex", gap: "6px" }}>
                    <a
                      href={formatTelLink(b.phones[0])}
                      className="button button--xs button--outline"
                      style={{ textDecoration: "none", fontSize: "13px", padding: "6px 12px" }}
                    >
                      Call {b.shortName || b.displayLabel}
                    </a>
                    <a
                      href={formatBranchWhatsAppLink(b.whatsapp, b.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button button--xs"
                      style={{
                        textDecoration: "none",
                        fontSize: "13px",
                        padding: "6px 12px",
                        background: "#25D366",
                        color: "#fff",
                      }}
                    >
                      WhatsApp {b.shortName || b.displayLabel}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="recaptcha-legal-text">
            This site is protected by reCAPTCHA and the Google{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
              Terms of Service
            </a>{" "}
            apply.
          </p>
        </form>
      </div>
    </div>
  );
}
