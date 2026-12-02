export function SiteHeader({ kicker = null, actions }) {
  return (
    <>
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
