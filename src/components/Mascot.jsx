export default function Mascot({ size = 96, mood = 'happy' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`mascot mascot-${mood}`}
      role="img"
      aria-label="小羊同学"
    >
      {/* 云朵羊毛 */}
      <g stroke="#E7DCC8" strokeWidth="3" fill="#FFFFFF">
        <circle cx="42" cy="70" r="17" />
        <circle cx="62" cy="62" r="16" />
        <circle cx="80" cy="72" r="16" />
        <circle cx="60" cy="82" r="18" />
        <circle cx="44" cy="88" r="12" />
        <circle cx="78" cy="89" r="12" />
      </g>
      {/* 腿 */}
      <rect x="46" y="93" width="9" height="14" rx="4.5" fill="#F4C89A" stroke="#DFA877" strokeWidth="2.5" />
      <rect x="66" y="93" width="9" height="14" rx="4.5" fill="#F4C89A" stroke="#DFA877" strokeWidth="2.5" />
      {/* 耳朵 */}
      <ellipse cx="31" cy="47" rx="9" ry="13" transform="rotate(-28 31 47)" fill="#FFD9C0" stroke="#DFA877" strokeWidth="3" />
      <ellipse cx="89" cy="47" rx="9" ry="13" transform="rotate(28 89 47)" fill="#FFD9C0" stroke="#DFA877" strokeWidth="3" />
      {/* 脸 */}
      <ellipse cx="60" cy="54" rx="27" ry="24" fill="#FFEFD9" stroke="#E3B183" strokeWidth="3" />
      {/* 刘海卷 */}
      <path d="M52 31c2-7 9-9 13-4 3-5 10-3 10 4" fill="#FFFFFF" stroke="#E7DCC8" strokeWidth="3" strokeLinecap="round" />
      {/* 眼睛 */}
      {mood === 'sad' ? (
        <g stroke="#3B3550" strokeWidth="3.4" strokeLinecap="round" fill="none">
          <path d="M47 54l8 6M55 54l-8 6" />
          <path d="M65 54l8 6M73 54l-8 6" />
        </g>
      ) : (
        <g fill="#3B3550">
          <circle cx="50" cy="55" r="4.2" />
          <circle cx="70" cy="55" r="4.2" />
          <circle cx="51.6" cy="53.4" r="1.5" fill="#fff" />
          <circle cx="71.6" cy="53.4" r="1.5" fill="#fff" />
        </g>
      )}
      {/* 腮红 */}
      <ellipse cx="41" cy="64" rx="5.5" ry="4" fill="#FFB4B4" opacity="0.75" />
      <ellipse cx="79" cy="64" rx="5.5" ry="4" fill="#FFB4B4" opacity="0.75" />
      {/* 嘴 */}
      {mood === 'sad' ? (
        <path d="M55 70q5-4 10 0" fill="none" stroke="#C97C5A" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M54 67q6 7 12 0" fill="none" stroke="#C97C5A" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  )
}
