// Düz vektör ürün illüstrasyonları. Gerçek fotoğraf geldiğinde bu bileşen yerine <img> kullanılabilir.
const A = {
  apple: (<><path d="M50 30C32 18 12 32 17 58c5 24 22 34 33 28 11 6 28-4 33-28 5-26-15-40-33-28z" fill="#DC2626" /><path d="M50 30c0-8 2-14 8-20" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M54 22c8-8 18-6 22-2-4 8-14 10-22 2z" fill="#16A34A" /><ellipse cx="33" cy="50" rx="5" ry="12" fill="#fff" opacity=".28" transform="rotate(18 33 50)" /></>),
  tomato: (<><circle cx="50" cy="57" r="34" fill="#EF4444" />{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="50" cy="30" rx="14" ry="5" fill="#15803D" transform={`rotate(${r} 50 30)`} />)}<circle cx="50" cy="30" r="4" fill="#166534" /><ellipse cx="32" cy="56" rx="5" ry="11" fill="#fff" opacity=".28" transform="rotate(15 32 56)" /></>),
  cucumber: (<g transform="rotate(-28 50 50)"><rect x="8" y="36" width="84" height="28" rx="14" fill="#16A34A" /><rect x="14" y="40" width="72" height="6" rx="3" fill="#4ADE80" opacity=".6" />{[24, 40, 56, 72].map((x) => <circle key={x} cx={x} cy="56" r="2" fill="#166534" />)}</g>),
  banana: (<><path d="M22 24C18 56 36 80 80 76c-8 10-26 14-42 8C14 74 8 44 22 24z" fill="#FACC15" /><path d="M30 34c-2 22 10 38 38 40" stroke="#FDE68A" strokeWidth="4" fill="none" strokeLinecap="round" /><rect x="16" y="14" width="9" height="14" rx="3" fill="#78350F" /></>),
  steak: (<><path d="M22 40C24 22 52 14 74 24c16 8 14 30 6 42-10 14-34 20-50 10C16 68 20 52 22 40z" fill="#B91C1C" /><path d="M32 44c4-10 22-14 34-8 8 4 6 16 0 24-8 10-24 12-32 4-4-6-4-14-2-20z" fill="#EF4444" /><path d="M30 72c6 8 20 10 30 4" stroke="#fff" strokeWidth="4" fill="none" opacity=".85" strokeLinecap="round" /><circle cx="62" cy="44" r="7" fill="#FEF3C7" /></>),
  chicken: (<><ellipse cx="42" cy="46" rx="28" ry="22" fill="#F59E0B" transform="rotate(-30 42 46)" /><ellipse cx="34" cy="38" rx="10" ry="6" fill="#FCD34D" opacity=".7" transform="rotate(-30 34 38)" /><rect x="58" y="62" width="32" height="8" rx="4" transform="rotate(40 58 62)" fill="#FEF3C7" /><circle cx="84" cy="80" r="6" fill="#FEF3C7" /><circle cx="76" cy="88" r="6" fill="#FEF3C7" /></>),
  cheese: (<><path d="M12 62L88 34V74H12z" fill="#FACC15" /><path d="M12 62L40 42l48-8z" fill="#FDE68A" /><circle cx="30" cy="70" r="5" fill="#EAB308" /><circle cx="56" cy="62" r="4" fill="#EAB308" /><circle cx="74" cy="66" r="5" fill="#EAB308" /></>),
  oil: (<><rect x="32" y="34" width="36" height="56" rx="10" fill="#FACC15" /><rect x="42" y="18" width="16" height="18" rx="3" fill="#FDE047" /><rect x="40" y="10" width="20" height="10" rx="3" fill="#16A34A" /><rect x="32" y="52" width="36" height="22" fill="#fff" /><circle cx="50" cy="63" r="6" fill="#DC2626" /></>),
  rice: (<><path d="M26 24h48l8 8-6 56H24l-6-56z" fill="#E7D8B8" /><path d="M26 24c8-8 40-8 48 0" stroke="#A16207" strokeWidth="3" fill="none" /><rect x="30" y="46" width="40" height="24" rx="4" fill="#16A34A" /><path d="M42 58h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></>),
  detergent: (<><rect x="30" y="36" width="40" height="54" rx="8" fill="#16A34A" /><rect x="40" y="20" width="22" height="18" rx="3" fill="#DC2626" /><rect x="58" y="14" width="18" height="8" rx="3" fill="#DC2626" /><rect x="30" y="54" width="40" height="22" fill="#fff" /><circle cx="50" cy="65" r="6" fill="#16A34A" /></>),
  pot: (<><path d="M20 44h60v28c0 10-8 18-18 18H38c-10 0-18-8-18-18z" fill="#CBD5E1" /><path d="M16 44c0-12 16-18 34-18s34 6 34 18z" fill="#94A3B8" /><circle cx="50" cy="22" r="5" fill="#DC2626" /><rect x="6" y="50" width="14" height="6" rx="3" fill="#475569" /><rect x="80" y="50" width="14" height="6" rx="3" fill="#475569" /></>),
  glass: (<><path d="M28 20h44l-6 66H34z" fill="#BAE6FD" opacity=".85" /><path d="M31 46h38l-3 40H34z" fill="#7DD3FC" /><path d="M36 26l3 50" stroke="#fff" strokeWidth="3" opacity=".6" strokeLinecap="round" /></>),
};

export default function ProductArt({ name, className = "" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-hidden="true">
      {A[name] || <circle cx="50" cy="50" r="30" fill="#16A34A" />}
    </svg>
  );
}
