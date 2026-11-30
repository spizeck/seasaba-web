import { ChevronDown, ExternalLink } from "lucide-react";
import type { ProfessionalCredential } from "@/data/team";

function CredentialLink({ credential }: { credential: ProfessionalCredential }) {
  return (
    <a
      href={credential.verificationUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-start gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-ring"
    >
      <span>{credential.title}</span>
      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">(opens issuing agency certification page)</span>
    </a>
  );
}

function CredentialItem({ credential }: { credential: ProfessionalCredential }) {
  return (
    <li className="rounded-lg border border-border/50 bg-background p-3">
      <CredentialLink credential={credential} />
      <p className="mt-1 text-xs text-muted-foreground">
        Issued by {credential.issuingOrganization}
      </p>
    </li>
  );
}

/**
 * Reusable verified-credential presentation for individual staff profiles.
 * A restrained featured set remains visible; the complete credential list is
 * available through native, keyboard-accessible disclosure controls.
 */
export function StaffCredentials({
  credentials,
}: {
  credentials: ProfessionalCredential[];
}) {
  if (credentials.length === 0) return null;

  const featured = credentials.filter((credential) => credential.featured);
  const additional = credentials.filter((credential) => !credential.featured);
  const visible = featured.length > 0 ? featured : credentials.slice(0, 8);
  const hidden = featured.length > 0 ? additional : credentials.slice(8);

  return (
    <section className="mt-12 max-w-4xl rounded-lg border border-border/60 bg-card p-5 sm:p-6">
      <h2 className="text-xl font-semibold text-foreground">
        Verified diving credentials
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Certification titles link to their public issuing-agency certification
        pages. These credentials confirm awarded qualifications and do not by
        themselves represent current teaching authorization.
      </p>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {visible.map((credential) => (
          <CredentialItem key={credential.verificationUrl} credential={credential} />
        ))}
      </ul>

      {hidden.length > 0 && (
        <details className="group mt-4 rounded-lg border border-border/50 bg-muted/20 p-4">
          <summary className="cursor-pointer list-none rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline focus-ring [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1.5">
              Show {hidden.length} additional verified qualifications
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </span>
          </summary>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {hidden.map((credential) => (
              <CredentialItem key={credential.verificationUrl} credential={credential} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
