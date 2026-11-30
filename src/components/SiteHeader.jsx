export function SiteHeader({ kicker = null, actions }) {
  return (
    <>
      <div className="org-strip">
        <div className="org-logo-row" role="group" aria-label="Event partners">
          <img className="org-logo org-logo-office" src="/organizer-office.png" alt="Office of Students' Welfare, VIT Bhopal University" />
          <img className="org-logo org-logo-cisco" src="/organizer-cisco.png" alt="Cisco Community VITB" />
          <img className="org-logo org-logo-samvit" src="/organizer-samvit.png" alt="samVITya" />
          <img className="org-logo org-logo-vit" src="/organizer-vit.png" alt="VIT Bhopal" />
        </div>
      </div>

      <header className="top-bar">
        <div className="event-title-wrap">
          <h1 className="event-title-art-heading">
            <img
              className="event-title-art"
              src="/event-title-art.png"
              alt="The Uptime Ultimatum. 7200 seconds. Keep your brain online."
              fetchPriority="high"
            />
          </h1>
          {kicker ? <p className="event-kicker">{kicker}</p> : null}
        </div>

        <div className="header-actions">{actions}</div>
      </header>
    </>
  );
}
