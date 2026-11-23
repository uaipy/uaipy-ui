/** Endereço do dashboard; configurável por ambiente (ex.: app.uaipy.com.br em produção). */
const base = (
  (import.meta.env.VITE_DASHBOARD_URL as string | undefined) ?? 'https://uaipy-dashboard.vercel.app'
).replace(/\/$/, '')

export const dashboardUrl = {
  login: `${base}/login`,
  register: `${base}/cadastro`,
}
