import { ChevronDown, ExternalLink, FileText } from "lucide-react";
import type { ProfessionalCredential } from "@/data/team";

type CredentialGroup = "instructor" | "diver";

function credentialGroup(credential: ProfessionalCredential): CredentialGroup {
  if (credential.title.includes("Instructor")) return "instructor";
  return "diver";
}

function groupCredentials(credentials: ProfessionalCredential[]) {
  return {
    instructor: credentials.filter((credential) => credentialGroup(credential) === "instructor"),
    diver: credentials.filter((credential) => credentialGroup(credential) === "diver"),
  };
}

function CredentialLink({ credential }: { credential: ProfessionalCredential }) {
  const isVerificationLetter = credential.verificationType === "verification-letter";
  const label = isVerificationLetter ? "View Verification Letter (PDF)" : "View certification page";
  const Icon = isVerificationLetter ? FileText : ExternalLink;

  return (
    <a
      href={credential.verificationUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} for ${credential.title}`}
      className="group inline-flex items-center gap-1 rounded-md text-xs font-semibold text-primary underline-offset-4 hover:underline focus-ring"
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

function CredentialItem({ credential }: { credential: ProfessionalCredential }) {
  return (
    <li className="rounded-md border border-border/50 bg-background px-3 py-2">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-foreground">{credential.title}</p>
        <span className="mt-0.5 shrink-0 rounded-full bg-muted px-2 py-0.5 text-[0.6875rem] font-semibold text-muted-foreground">
          {credential.issuingOrganization}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        {credential.completionDate && (
          <span className="text-xs text-muted-foreground">Completed {credential.completionDate}</span>
        )}
        <CredentialLink credential={credential} />
      </div>
    </li>
  );
}

function CredentialGroupList({
  title,
  credentials,
}: {
  title: string;
  credentials: ProfessionalCredential[];
}) {
  if (credentials.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <ul className="mt-3 list-none space-y-2 pl-0">
        {credentials.map((credential) => (
          <CredentialItem key={credential.verificationUrl} credential={credential} />
        ))}
      </ul>
    </div>
  );
}

/**
 * Reusable credential presentation for individual staff profiles.
 * A restrained featured set remains visible; the complete credential list is
 * available through native, keyboard-accessible disclosure controls.
 */
export function StaffCredentials({
  credentials,
}: {
  credentials: ProfessionalCredential[];
}) {
  if (credentials.length === 0) return null;

  const featured = groupCredentials(credentials.filter((credential) => credential.featured));
  const additional = groupCredentials(credentials.filter((credential) => !credential.featured));
  const visibleFallback = groupCredentials(credentials.slice(0, 8));
  const hiddenFallback = groupCredentials(credentials.slice(8));
  const visible = credentials.some((credential) => credential.featured) ? featured : visibleFallback;
  const hidden = credentials.some((credential) => credential.featured) ? additional : hiddenFallback;
  const hiddenCount = hidden.instructor.length + hidden.diver.length;

  return (
    <section className="mt-12 max-w-4xl rounded-lg border border-border/60 bg-card p-5 sm:p-6">
      <h2 className="text-xl font-semibold text-foreground">
        Professional Diving Credentials
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Chad holds professional instructor and technical diving qualifications through SDI and TDI.
        Select a qualification to view its official verification document.
      </p>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <CredentialGroupList title="Instructor qualifications" credentials={visible.instructor} />
        <div className="space-y-5">
          <CredentialGroupList title="Diver qualifications" credentials={visible.diver} />
        </div>
      </div>

      {hiddenCount > 0 && (
        <details className="group mt-4 rounded-lg border border-border/50 bg-muted/20 p-4">
          <summary className="cursor-pointer list-none rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline focus-ring [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1.5">
              Show {hiddenCount} additional qualifications
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </span>
          </summary>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <CredentialGroupList title="Additional instructor qualifications" credentials={hidden.instructor} />
            <div className="space-y-5">
              <CredentialGroupList title="Additional diver qualifications" credentials={hidden.diver} />
            </div>
          </div>
        </details>
      )}
    </section>
  );
}
