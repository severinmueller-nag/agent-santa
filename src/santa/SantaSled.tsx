/** Decorative sled with Santa, pulled westward by two reindeer (the lead one is Rudolph). */
export function SantaSled({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 130 50" aria-hidden="true" focusable="false">
      <g className="santa-sled__trail">
        <circle cx="125" cy="22" r="1.4" />
        <circle cx="121" cy="16" r="1" />
        <circle cx="127.5" cy="30" r="0.9" />
      </g>
      <path className="santa-sled__reins" d="M79.5 29.5 Q63 31 45.5 30 L13.5 30" />
      <Reindeer x={2} y={8} lead />
      <Reindeer x={34} y={8} />
      <g className="santa-sled__sleigh" transform="translate(66 10)">
        <path className="santa-sled__runner" d="M-5 30 Q-6 36 0 36 L50 36 Q58 36 58 29 M10 30 L10 36 M42 30 L42 36" />
        <ellipse className="santa-sled__sack" cx="45" cy="12" rx="7" ry="8.5" />
        <path className="santa-sled__sack-tie" d="M41 5 Q45 3 49 5" />
        <g className="santa-sled__santa">
          <ellipse className="santa-sled__coat" cx="27" cy="16" rx="8.5" ry="7" />
          <path className="santa-sled__arm" d="M21 15 L14 19.5" />
          <circle className="santa-sled__mitten" cx="13.5" cy="19.5" r="2.2" />
          <circle className="santa-sled__face" cx="26" cy="6" r="4.2" />
          <path className="santa-sled__beard" d="M21.6 6 Q21.8 13.5 26 14 Q30.2 13.5 30.4 6 Q28 9.2 26 9.2 Q24 9.2 21.6 6 Z" />
          <path className="santa-sled__hat" d="M21.4 4.4 Q23 -3 30 -1 Q33 0 34.2 3.4 L30.6 4.6 Z" />
          <rect className="santa-sled__trim" x="21" y="3.4" width="10" height="2.4" rx="1.2" />
          <circle className="santa-sled__trim" cx="34.6" cy="3.6" r="1.9" />
        </g>
        <path className="santa-sled__body" d="M2 20 L40 20 L44 12 Q46 8 50 9.5 L54 12.5 Q55.5 14.5 54.5 18 L52 30 L6 30 Q2 30 2 26 Z" />
        <path className="santa-sled__stripe" d="M3 25 L53 25" />
      </g>
    </svg>
  )
}

function Reindeer({ x, y, lead = false }: { x: number; y: number; lead?: boolean }) {
  return (
    <g className="santa-sled__reindeer" transform={`translate(${x} ${y})`}>
      <path className="santa-sled__antler" d="M8 9.5 C7 6 8 3 10 1 M8.4 6 L5.6 4 M9.2 3.6 L11.8 2.4 M10.2 10 C11 7 13 5 15 4 M12 6.6 L13 3.6" />
      <path className="santa-sled__leg" d="M10 28 L6 35 M13 29 L11 37 M20 29 L23 36 M24 27 L28 32" />
      <ellipse className="santa-sled__fur" cx="16" cy="24" rx="10" ry="6" />
      <path className="santa-sled__fur" d="M9 22 Q6 17 7 13 L11 14 Q11 18 13 21 Z" />
      <ellipse className="santa-sled__fur" cx="6" cy="13" rx="5" ry="3.6" />
      <ellipse className="santa-sled__fur" cx="10" cy="10.5" rx="2" ry="1" transform="rotate(-30 10 10.5)" />
      <circle className="santa-sled__tail" cx="26" cy="21" r="1.8" />
      <circle className="santa-sled__eye" cx="5.6" cy="12" r="0.8" />
      <circle className={lead ? 'santa-sled__nose santa-sled__nose--lead' : 'santa-sled__nose'} cx="1.2" cy="13.8" r="1.7" />
      <path className="santa-sled__harness" d="M11 19 Q12.5 24 11 29" />
      <circle className="santa-sled__bell" cx="11.8" cy="25.5" r="1.2" />
    </g>
  )
}
