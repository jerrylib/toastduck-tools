const paths = {
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
  calendar: 'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4',
  exchange: 'M3 8h18l-5-5M21 16H3l5 5',
  file: 'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7M9 16h7',
  plus: 'M12 4v16M4 12h16',
  x: 'M6 6l12 12M6 18L18 6',
  search: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  sun: 'M12 7a5 5 0 1 0 .01 0 M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',
  moon: 'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  tick: 'M5 12l5 5L20 7',
  refresh: 'M20 10A8 8 0 0 0 5 8M20 4v6h-6M4 14a8 8 0 0 0 15 2M4 20v-6h6',
  edit: 'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  info: 'M12 2a10 10 0 1 0 .01 0M12 11v5M12 7v.5',
  upload: 'M12 16V3M7 8l5-5 5 5M4 15v6h16v-6',
  download: 'M12 3v13M7 11l5 5 5-5M4 15v6h16v-6',
  trash: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
}

export function Icon({ name }) {
  return (
    <svg className="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export function ToolHeader({ title, caption, children }) {
  return (
    <header className="tool-header">
      <div>
        <span className="tool-caption" lang="en">{caption}</span>
        <h1>{title}</h1>
      </div>
      {children}
    </header>
  )
}
