import type { ReactNode } from "react"
import { organizationWebsites, type Organization } from "@/lib/organization-logo"
import "./organization-link.css"

export function OrganizationLink({
  organization,
  language,
  children,
}: {
  organization: Organization
  language: "fr" | "en"
  children: ReactNode
}) {
  const website = organizationWebsites[organization]
  if (!website) return <span className="organization-link">{children}</span>
  return (
    <a className="organization-link" href={website} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only">
        {language === "fr" ? " — site officiel (nouvel onglet)" : " — official website (new tab)"}
      </span>
    </a>
  )
}
