// Şifre deneme koruması (bellekte tutulur; sunucu yeniden başlarsa sıfırlanır)
const WINDOW = 15 * 60 * 1000;
const MAX_FAILS = 5;
const GLOBAL_MAX = 100;            // herkes toplamı: 15 dakikada 100 hatalı deneme
const GLOBAL_LOCK = 10 * 60 * 1000; // aşılırsa tüm girişler 10 dakika kapanır
const g = globalThis;
g.__loginGuard ||= { ip: new Map(), all: [], globalLockUntil: 0 };
const st = g.__loginGuard;

export function lockedFor(ip) {
  const e = st.ip.get(ip || "?");
  return e && e.lockedUntil > Date.now() ? Math.ceil((e.lockedUntil - Date.now()) / 1000) : 0;
}
export const globalLockedFor = () => (st.globalLockUntil > Date.now() ? Math.ceil((st.globalLockUntil - Date.now()) / 1000) : 0);

export function registerFail(ip) {
  const now = Date.now(), k = ip || "?";
  const e = st.ip.get(k) || { fails: [], strikes: 0, lockedUntil: 0 };
  e.fails = e.fails.filter((t) => now - t < WINDOW);
  e.fails.push(now);
  let locked = 0;
  if (e.fails.length >= MAX_FAILS) {
    e.strikes++;
    locked = Math.min(60, 15 * 2 ** (e.strikes - 1)); // 15, 30, 60 dakika
    e.lockedUntil = now + locked * 60000;
    e.fails = [];
  }
  st.ip.set(k, e);
  st.all = st.all.filter((t) => now - t < WINDOW);
  st.all.push(now);
  // IP bilgisi sahte/değişken olsa bile toplam deneme sınırı korur
  if (st.all.length >= GLOBAL_MAX) { st.globalLockUntil = now + GLOBAL_LOCK; st.all = []; }
  if (st.ip.size > 2000) for (const [key, v] of st.ip) if (v.lockedUntil < now && !v.fails.length) st.ip.delete(key);
  return { left: Math.max(0, MAX_FAILS - e.fails.length), lockedMinutes: locked };
}

export const registerSuccess = (ip) => st.ip.delete(ip || "?");
// Birçok farklı adresten art arda hatalı deneme geliyorsa her denemeyi yavaşlat
export const underAttack = () => st.all.filter((t) => Date.now() - t < WINDOW).length >= 30;
