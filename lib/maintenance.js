import { isAdmin } from "./auth";

// Bakım modu açıksa: giriş yapmış yönetici siteyi normal görür, ziyaretçiler bakım sayfasını görür
export async function maintenanceState(c) {
  if (!c.maintenance?.enabled) return { on: false, admin: false };
  return { on: true, admin: await isAdmin() };
}
export async function blocksPublic(c) {
  const m = await maintenanceState(c);
  return m.on && !m.admin;
}
