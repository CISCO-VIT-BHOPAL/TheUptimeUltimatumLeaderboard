export function SiteHeader({ kicker = null, actions }) {
  return (
    <header className="top-bar">
      <div className="top-bar-spacer" aria-hidden="true" />

      <div className="event-title-wrap">
        <h1 className="event-title">
          <span className="title-solid">The Uptime</span>
          <span className="title-gradient">Ultimatum</span>
        </h1>
        {kicker ? <p className="event-kicker">{kicker}</p> : null}
      </div>

      <div className="header-actions">{actions}</div>
    </header>
  );
}
