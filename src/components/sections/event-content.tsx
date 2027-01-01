import { memo } from "react"
import { useTheme } from "@/lib/theme"
import { organizationLogo } from "@/lib/organization-logo"
import { OrganizationLink } from "@/components/shared/organization-link"
import { OrganisingCommittee } from "./organising-committee"
import { Booklet } from "./booklet"
import { Discover } from "./discover"
import { Poster } from "@/components/shared/poster"
import { SpeakerList } from "./speaker-list"
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarPlus, ChevronDown, Download } from "lucide-react"
import TextBlockAnimation from "@/components/ui/text-block-animation"
import { AnimatedDisclosure } from "@/components/ui/animated-disclosure"
import { LiquidGlassButton } from "@/components/ui/apple-tahoe-liquid-glass-button"
import { CONTACT_EMAIL, LINKEDIN_URL, LINKTREE_URL } from "@/content/links"
import { programme, marrakechDate } from "@/content/programme"
import { AgendaTable } from "./agenda-table"
import { ApplicationBackground } from "./application-background"
import { InteractiveGrid } from "@/components/ui/interactive-grid"
import { SmarttFooter } from "./smartt-footer"
import { VenueMap } from "./venue-map"
import { SchoolPhoto } from "./school-photo"
import type { Language } from "@/lib/language"
import { copy } from "@/content/copy"
import { institutions } from "@/content/institutions"
import "./event-content.css"

function Lines({ text }: { text: string }) {
  return text.split("\n").map((line, index) => (
    <span key={line}>
      {index > 0 && <br />}
      {line}
    </span>
  ))
}

export const EventContent = memo(function EventContent({
  language,
  onReturnToLandscape,
  photoBanner = false,
}: {
  language: Language
  onReturnToLandscape: () => void
  photoBanner?: boolean
}) {
  const t = copy[language]
  const { theme } = useTheme()
  // During the school, today's panel is already open.
  const today = marrakechDate()

  return (
    <>
      <TextBlockAnimation
        className="event-content"
        selector="h2, h3, h4, p:not(.venue-map-note), .programme-theme-heading > span, dt, dd > span, dd > small, .faq-question, .agenda-date, .agenda-title, .event-text-link > span, .application-form-label"
      >
        <InteractiveGrid className="event-reading-grid" cellSize={48} />
        <section
          className="event-section school-section"
          id="ecole"
          aria-labelledby="school-heading"
        >
          <div className={`school-title-reveal${photoBanner ? " school-photo-banner" : ""}`}>
            {photoBanner && <SchoolPhoto />}
            <h2 id="school-heading">
              <Lines text={t.schoolTitle} />
            </h2>
          </div>
          <dl className="school-facts">
            {t.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  <span>{fact.value}</span>
                  {"note" in fact && <small>{fact.note}</small>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="school-body-grid">
            <div className="school-introduction">
              {t.schoolParagraphs.slice(0, 2).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="school-supporting">
              <div className="school-summary">
                {t.schoolParagraphs.slice(2).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <a className="event-text-link" href="#programme">
                <span>{t.schoolLink}</span>
                <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
          <Booklet language={language} />
        </section>

        <section
          className="event-section programme-section"
          id="programme"
          aria-labelledby="programme-heading"
        >
          <div className="programme-introduction">
            <div>
              <h2 id="programme-heading">
                <Lines text={t.programTitle} />
              </h2>
            </div>
            <div className="programme-summary">
              <p>{t.programIntro}</p>
            </div>
          </div>
          <div className="programme-topics">
            <div className="programme-sheet">
              <Poster
                image="/images/school-topics"
                title={t.topicsSheet}
                width={960}
                language={language}
              />
            </div>
            <div className="programme-themes">
              {t.themes.map((theme) => (
                <article className="programme-theme" key={theme.title}>
                  <div className="programme-theme-heading">
                    <h3>{theme.title}</h3>
                    <span>{theme.detail}</span>
                  </div>
                  <p>{theme.body}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="workshops">
            <h3>{t.workshopsTitle}</h3>
            <div className="workshop-list">
              {t.workshops.map((workshop) => (
                <article key={workshop.title}>
                  <h4>{workshop.title}</h4>
                  <p>{workshop.body}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="programme-agenda">
            <h3>{t.agendaTitle}</h3>
            <p className="agenda-status">{t.agendaStatus}</p>
            <div className="agenda-actions">
              <a
                className="event-text-link"
                href={`/programme/smartt-27-programme-${language}.pdf`}
                download
              >
                <span>{t.programmePdf}</span>
                <Download size={17} aria-hidden="true" />
              </a>
              <a className="event-text-link" href={`/programme/smartt-27-${language}.ics`} download>
                <span>{t.programmeCalendar}</span>
                <CalendarPlus size={17} aria-hidden="true" />
              </a>
            </div>
            <div className="agenda-days">
              {programme.map((day) => (
                <AnimatedDisclosure
                  className="agenda-day"
                  key={day.date.fr}
                  defaultOpen={day.isoDate === today}
                  summaryClassName="agenda-toggle"
                  summary={
                    <>
                      <span className="agenda-date">{day.date[language]}</span>
                      <span className="agenda-title">{day.title[language]}</span>
                      <ChevronDown size={20} aria-hidden="true" />
                    </>
                  }
                >
                  <div className="agenda-description">
                    <p className="agenda-hours">{day.hours[language]}</p>
                    <AgendaTable day={day} language={language} />
                  </div>
                </AnimatedDisclosure>
              ))}
            </div>
          </div>
        </section>

        <section
          className="event-section speakers-section"
          id="intervenants"
          aria-labelledby="speakers-heading"
        >
          <div className="speakers-introduction">
            <div>
              <h2 id="speakers-heading">
                <Lines text={t.speakersTitle} />
              </h2>
            </div>
            <div>
              <div className="speakers-summary">
                <p>{t.speakersIntro}</p>
              </div>
            </div>
          </div>
          <SpeakerList language={language} />
          <div className="school-moments">
            {t.moments.map((moment) => (
              <article className="school-moment" key={moment.image}>
                <div>
                  <Poster
                    image={moment.image}
                    title={moment.sheet}
                    width={960}
                    language={language}
                  />
                </div>
                <div>
                  <h3>{moment.title}</h3>
                  <p>{moment.body}</p>
                </div>
              </article>
            ))}
          </div>
          <section className="committee-section" id="comite" aria-labelledby="committee-heading">
            <h3 id="committee-heading">{t.committee}</h3>
            <OrganisingCommittee language={language} />
          </section>
        </section>

        <section
          className="event-section practical-section"
          id="infos"
          aria-labelledby="practical-heading"
        >
          <div className="practical-introduction">
            <div>
              <h2 id="practical-heading">
                <Lines text={t.practicalTitle} />
              </h2>
            </div>
            <div className="practical-summary">
              <p>{t.practicalIntro}</p>
            </div>
            <p className="practical-pending">{t.practicalPending}</p>
            <dl className="practical-facts">
              <div>
                <dt>{t.locationLabel}</dt>
                <dd>
                  <span>{t.location}</span>
                  <small>{t.locationNote}</small>
                </dd>
              </div>
              <div>
                <dt>{t.dateLabel}</dt>
                <dd>
                  <span>{t.year}</span>
                  <small>{t.dateNote}</small>
                </dd>
              </div>
              <div>
                <dt>{t.contactLabel}</dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                  <small>{t.contactNote}</small>
                </dd>
              </div>
            </dl>
          </div>
          <div className="practical-questions">
            {t.faqs.map((faq) => (
              <AnimatedDisclosure
                key={faq.question}
                summaryClassName="faq-toggle"
                summary={
                  <>
                    <span className="faq-question">{faq.question}</span>
                    <ChevronDown size={19} aria-hidden="true" />
                  </>
                }
              >
                <p>{faq.answer}</p>
              </AnimatedDisclosure>
            ))}
          </div>
          <VenueMap language={language} />
        </section>

        <section
          className="application-section"
          id="candidature"
          aria-labelledby="application-heading"
        >
          <ApplicationBackground />
          <div className="application-inner">
            <div>
              <h2 id="application-heading">
                <Lines text={t.applicationTitle} />
              </h2>
            </div>
            <div className="application-copy">
              <div className="application-summary">
                <p>{t.applicationBody}</p>
              </div>
              <p className="application-status">{t.applicationStatus}</p>
              <LiquidGlassButton asChild appearance="light" material="regular" interactive>
                <a className="application-form-link" href="#programme">
                  <span className="application-form-label">{t.applicationLink}</span>
                  <span className="application-form-arrow" aria-hidden="true">
                    <ArrowUp size={22} strokeWidth={1.8} />
                  </span>
                </a>
              </LiquidGlassButton>
              <a
                className="event-text-link application-linkedin"
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{t.linkedin}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
                <span className="sr-only">{t.newTab}</span>
              </a>
            </div>
            <div className="application-linktree">
              <img
                src="/images/linktree-qr.svg"
                alt="QR code : linktr.ee/smartt.fst"
                width="148"
                height="148"
                loading="lazy"
              />
              <div>
                <h3>{t.linktreeTitle}</h3>
                <p>{t.linktreeBody}</p>
                <a
                  className="event-text-link"
                  href={LINKTREE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>linktr.ee/smartt.fst</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                  <span className="sr-only">{t.newTab}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <Discover language={language} />

        <div className="event-footer">
          <div className="footer-institutions">
            <div className="institution-group">
              <p>{t.organizer}</p>
              <div>
                {institutions
                  .filter((institution) => institution.group === "organizer")
                  .map((institution) => (
                    <OrganizationLink
                      key={institution.image}
                      organization={institution.image}
                      language={language}
                    >
                      <img
                        src={organizationLogo(institution.image, theme)}
                        alt={institution.name}
                        width="220"
                        height="100"
                        loading="lazy"
                      />
                    </OrganizationLink>
                  ))}
              </div>
            </div>
            <div className="institution-group institution-collaborators">
              <p>{t.collaboration}</p>
              <div>
                {institutions
                  .filter((institution) => institution.group === "collaboration")
                  .map((institution) => (
                    <OrganizationLink
                      key={institution.image}
                      organization={institution.image}
                      language={language}
                    >
                      <img
                        src={organizationLogo(institution.image, theme)}
                        alt={institution.name}
                        width="220"
                        height="100"
                        loading="lazy"
                      />
                    </OrganizationLink>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </TextBlockAnimation>
      <SmarttFooter theme={theme} language={language} onReturnToLandscape={onReturnToLandscape} />
    </>
  )
})
