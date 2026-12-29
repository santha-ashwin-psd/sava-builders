import { t as L } from "./labourContractor-D_k3Z5dA.js";
const T = "Draft", b = "Pending approval", y = "Approved", D = "Submitted", w = "Sent back", g = "Cancelled", h = [
  { key: "d_sat", label: "Sat" },
  { key: "d_sun", label: "Sun" },
  { key: "d_mon", label: "Mon" },
  { key: "d_tue", label: "Tue" },
  { key: "d_wed", label: "Wed" },
  { key: "d_thu", label: "Thu" },
  { key: "d_fri", label: "Fri" }
], W = ["C", "SK"], R = (t) => t === "C" ? "USK" : t || "", O = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], p = (t) => {
  const [e, a, n] = String(t).slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(e, a - 1, n));
}, j = (t) => t.toISOString().slice(0, 10), N = (t) => String(t).padStart(2, "0"), s = (t) => Number(t) || 0;
function Y(t) {
  return String(t ?? "").replace(/[^0-9.]/g, "").replace(/^(\d*\.\d*).*$/, "$1");
}
function _(t) {
  const e = p(t);
  return e.setUTCDate(e.getUTCDate() - (e.getUTCDay() + 1) % 7), j(e);
}
function M(t) {
  const e = p(_(t));
  return e.setUTCDate(e.getUTCDate() + 6), j(e);
}
function H(t) {
  if (!t) return "";
  const e = p(_(t)), a = p(M(t));
  return e.getUTCDate() + " " + O[e.getUTCMonth()] + " to " + a.getUTCDate() + " " + O[a.getUTCMonth()] + " " + a.getUTCFullYear();
}
function v(t) {
  const e = (a) => N(a.getUTCDate()) + "/" + N(a.getUTCMonth() + 1) + "/" + String(a.getUTCFullYear()).slice(2);
  return e(p(_(t))) + " TO " + e(p(M(t)));
}
function P(t) {
  const e = t % 100;
  return t + (e >= 11 && e <= 13 ? "TH" : { 1: "ST", 2: "ND", 3: "RD" }[t % 10] || "TH");
}
function I(t) {
  const e = p(_(t));
  return h.map((a, n) => {
    const r = new Date(e);
    return r.setUTCDate(e.getUTCDate() + n), P(r.getUTCDate());
  });
}
const k = (t, e) => {
  const a = 10 ** e;
  return Math.sign(t) * Math.round(Math.abs(t) * a + 1e-9) / a;
};
function C(t) {
  return h.reduce((e, a) => e + (Number(t[a.key]) ? 1 : 0), 0);
}
function U(t, e, a) {
  const n = s(t[e + "_pct"]);
  return n ? k(a * n / 100, 2) : s(t[e]);
}
function A(t) {
  const e = C(t), a = s(t.rate), n = k(s(t.ot_hours) * a / 8, 2), r = e * a + n, d = U(t, "sha", r), l = U(t, "nssf", r), o = e === 0 && n === 0 ? 0 : k(r - d - l, 0);
  return { days: e, otAmount: n, gross: r, sha: d, nssf: l, total: o };
}
function J(t, e) {
  return t[e + "_pct"] ? t[e + "_pct"] + "%" : t[e] ?? "";
}
function G(t) {
  const e = { employees: 0, days: 0, otAmount: 0, sha: 0, nssf: 0, total: 0 };
  for (const a of t) {
    const n = A(a);
    (n.days > 0 || s(a.ot_hours) > 0) && (e.employees++, e.sha += n.sha, e.nssf += n.nssf), e.days += n.days, e.otAmount += n.otAmount, e.total += n.total;
  }
  return e;
}
function z(t = [], e = [], a = {}) {
  const n = new Map(e.map((o) => [o.employee, o])), r = ["grade", "area_of_work", "rate", "ot_hours", "sha", "sha_pct", "nssf", "nssf_pct", ...h.map((o) => o.key)], d = [], l = t.map((o) => {
    const c = n.get(o.employee);
    if (n.delete(o.employee), !c)
      return e.length && d.push(o.employee_name || o.employee), { ...o, locked: !1 };
    const m = { ...o, locked: !1 };
    for (const i of r) m[i] = c[i] === void 0 ? o[i] : c[i];
    for (const i of Object.keys(o.taken || {})) m[i] = 0;
    return m;
  });
  for (const o of n.values()) C(o) > 0 && l.push({ ...o, locked: !0, employee_name: o.employee_name || (a[o.employee] || {}).worker_name || "", id_no: o.id_no || (a[o.employee] || {}).id_no || "" });
  return l.sort((o, c) => String(o.employee_name || "").toLowerCase().localeCompare(String(c.employee_name || "").toLowerCase())), { rows: l, added: d };
}
const E = (t) => t.employee_name || t.employee;
function V(t, e, a = !1) {
  return !a && !t.locked && !(t.taken && t.taken[e]);
}
function B(t) {
  if (s(t.rate) < 0) return "Rate can't be negative";
  if (s(t.ot_hours) < 0) return "OT hours can't be negative";
  if (s(t.sha) < 0) return "SHA can't be negative";
  if (s(t.nssf) < 0) return "NSSF can't be negative";
  if (s(t.sha_pct) > 100 || s(t.nssf_pct) > 100) return "SHA or NSSF % can't be over 100";
  const e = A(t);
  return (e.days > 0 || s(t.ot_hours) > 0) && s(t.rate) > 0 && e.total < 0 ? "SHA and NSSF are more than the wage" : "";
}
function q(t) {
  const e = [], a = t.filter((n) => C(n) > 0 || s(n.ot_hours) > 0);
  a.length || e.push("Tick attendance for at least one worker.");
  for (const n of a) s(n.rate) <= 0 && e.push("Rate per day is missing for " + E(n) + ".");
  for (const n of t) {
    const r = B(n);
    r && e.push(E(n) + ": " + r);
  }
  return e;
}
function $(t, e = []) {
  const a = {};
  return t.project || (a.project = "Select the project"), t.week_date ? t.project && !e.length && (a.week_date = "There are no Active workers on this project") : a.week_date = "Pick a date in the week", a;
}
function x(t, e) {
  return e === "draft" ? t.status === T || t.status === w : e === "pending" ? t.status === b : e === "approved" ? t.status === y : e === "submitted" ? t.status === D : e === "cancelled" ? t.status === g : !0;
}
function Q(t) {
  const e = { all: 0, draft: 0, pending: 0, approved: 0, submitted: 0, cancelled: 0 };
  for (const a of t) for (const n of ["all", "draft", "pending", "approved", "submitted", "cancelled"]) x(a, n) && e[n]++;
  return e;
}
function X(t, e = L()) {
  const a = () => ({ n: 0, value: 0 }), n = { all: a(), pending: a(), approved: a(), submitted: a(), monthValue: 0, latest: null }, r = String(e).slice(0, 7);
  for (const d of t || []) {
    if (d.status === g) continue;
    const l = s(d.total_amount);
    n.all.n++, n.all.value += l;
    for (const c of ["pending", "approved", "submitted"]) x(d, c) && (n[c].n++, n[c].value += l);
    if (d.status !== D) continue;
    const o = String(d.week_start || "").slice(0, 10);
    o && (o.slice(0, 7) === r && (n.monthValue += l), (!n.latest || o > n.latest.week_start) && (n.latest = { week_start: o, value: l }));
  }
  return n;
}
function Z(t, e) {
  const a = String(e || "").trim().toLowerCase();
  return a ? [t.name, t.status, t.project_label, H(t.week_start)].some((n) => String(n || "").toLowerCase().includes(a)) : !0;
}
function tt(t, e) {
  const a = t === T || t === w;
  return {
    canEdit: a,
    canSend: a,
    canApprove: t === b && !!e,
    canSendBack: t === b && !!e,
    canSubmit: t === y,
    canCancel: (t === w || t === y || t === D) && !!e,
    canAmend: t === g && !!e
  };
}
function et(t, e = /* @__PURE__ */ new Set()) {
  return t.status === g ? !e.has(t.name) : t.status === T && !t.raised_by;
}
function nt(t) {
  return new Set((t || []).map((e) => e.amends_sheet).filter(Boolean));
}
function at(t, e, a) {
  return {
    doctype: "Labour Attendance Sheet",
    ...t.name ? { name: t.name } : {},
    company: a,
    project: t.project,
    week_start: t.week_date,
    lines: e.map((n) => ({
      employee: n.employee,
      grade: n.grade || "C",
      area_of_work: n.area_of_work || "",
      ...Object.fromEntries(h.map((r) => [r.key, Number(n[r.key]) ? 1 : 0])),
      rate: s(n.rate),
      ot_hours: s(n.ot_hours),
      sha: s(n.sha),
      sha_pct: s(n.sha_pct),
      nssf: s(n.nssf),
      nssf_pct: s(n.nssf_pct)
    }))
  };
}
const u = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), f = (t) => Math.round(s(t)).toLocaleString("en-US"), S = (t) => (Math.round(s(t) * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
function ot(t, e, a = "") {
  const n = I(t), r = G(e), d = '<tr><th rowspan="2">S.NO</th><th rowspan="2">NAMES</th><th rowspan="2">ID NO.</th><th rowspan="2">Grade</th><th rowspan="2">AREA OF WORK</th>' + n.map((c) => "<th>" + c + "</th>").join("") + '<th rowspan="2">Days</th><th rowspan="2">Rate</th><th rowspan="2">OT</th><th rowspan="2">OT amount</th><th rowspan="2">SHA</th><th rowspan="2">NSSF</th><th rowspan="2">Total</th><th rowspan="2" class="sg">SIGNATURE</th><th rowspan="2" class="sg">ID NO</th></tr><tr>' + h.map((c) => "<th>" + c.label + "</th>").join("") + "</tr>", l = e.map((c, m) => {
    const i = A(c);
    return "<tr><td>" + (m + 1) + '</td><td class="l">' + u(c.employee_name) + "</td><td>" + u(c.id_no) + "</td><td>" + u(R(c.grade)) + "</td><td>" + u(c.area_of_work) + "</td>" + h.map((F) => "<td>" + (Number(c[F.key]) ? 1 : 0) + "</td>").join("") + "<td>" + i.days + "</td><td>" + f(c.rate) + "</td><td>" + (s(c.ot_hours) ? S(c.ot_hours) : "") + "</td><td>" + S(i.otAmount) + "</td><td>" + f(i.sha) + "</td><td>" + f(i.nssf) + "</td><td><b>" + f(i.total) + "</b></td><td></td><td></td></tr>";
  }).join(""), o = '<tr class="tt"><td colspan="12" class="l"><b>Total (' + r.employees + " workers)</b></td><td><b>" + r.days + "</b></td><td></td><td></td><td><b>" + S(r.otAmount) + "</b></td><td><b>" + f(r.sha) + "</b></td><td><b>" + f(r.nssf) + "</b></td><td><b>" + f(r.total) + "</b></td><td></td><td></td></tr>";
  return '<!doctype html><html><head><meta charset="utf-8"><title>Weekly wages payment sheet ' + u(v(t)) + "</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:Arial,Helvetica,sans-serif;font-size:11px;margin:0}h1{font-size:13px;text-align:center;text-decoration:underline;margin:0 0 8px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:3px 4px;text-align:center}td.l{text-align:left}th.sg{min-width:70px}tr.tt td{background:#f3f3f3}p.pj{margin:0 0 8px;font-weight:bold;text-align:center}</style></head><body><h1>WEEKLY WAGES PAYMENT SHEET " + u(v(t)) + "</h1>" + (a ? '<p class="pj">PROJECT: ' + u(a) + "</p>" : "") + "<table>" + d + l + o + "</table></body></html>";
}
export {
  y as A,
  g as C,
  h as D,
  W as G,
  b as P,
  w as S,
  D as a,
  tt as b,
  Y as c,
  V as d,
  J as e,
  A as f,
  R as g,
  Q as h,
  x as i,
  Z as j,
  X as k,
  et as l,
  z as m,
  G as n,
  I as o,
  ot as p,
  nt as q,
  B as r,
  q as s,
  at as t,
  $ as v,
  H as w
};
