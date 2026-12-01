import { t as L } from "./labourContractor-D_k3Z5dA.js";
const k = "Draft", S = "Pending approval", _ = "Approved", T = "Submitted", w = "Sent back", g = "Cancelled", f = [
  { key: "d_sat", label: "Sat" },
  { key: "d_sun", label: "Sun" },
  { key: "d_mon", label: "Mon" },
  { key: "d_tue", label: "Tue" },
  { key: "d_wed", label: "Wed" },
  { key: "d_thu", label: "Thu" },
  { key: "d_fri", label: "Fri" }
], K = ["C", "SK"], R = (t) => t === "C" ? "USK" : t || "", A = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], p = (t) => {
  const [e, n, a] = String(t).slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(e, n - 1, a));
}, N = (t) => t.toISOString().slice(0, 10), O = (t) => String(t).padStart(2, "0"), c = (t) => Number(t) || 0;
function W(t) {
  return String(t ?? "").replace(/[^0-9.]/g, "").replace(/^(\d*\.\d*).*$/, "$1");
}
function y(t) {
  const e = p(t);
  return e.setUTCDate(e.getUTCDate() - (e.getUTCDay() + 1) % 7), N(e);
}
function j(t) {
  const e = p(y(t));
  return e.setUTCDate(e.getUTCDate() + 6), N(e);
}
function F(t) {
  if (!t) return "";
  const e = p(y(t)), n = p(j(t));
  return e.getUTCDate() + " " + A[e.getUTCMonth()] + " to " + n.getUTCDate() + " " + A[n.getUTCMonth()] + " " + n.getUTCFullYear();
}
function U(t) {
  const e = (n) => O(n.getUTCDate()) + "/" + O(n.getUTCMonth() + 1) + "/" + String(n.getUTCFullYear()).slice(2);
  return e(p(y(t))) + " TO " + e(p(j(t)));
}
function H(t) {
  const e = t % 100;
  return t + (e >= 11 && e <= 13 ? "TH" : { 1: "ST", 2: "ND", 3: "RD" }[t % 10] || "TH");
}
function P(t) {
  const e = p(y(t));
  return f.map((n, a) => {
    const s = new Date(e);
    return s.setUTCDate(e.getUTCDate() + a), H(s.getUTCDate());
  });
}
const v = (t, e) => {
  const n = 10 ** e;
  return Math.sign(t) * Math.round(Math.abs(t) * n + 1e-9) / n;
};
function D(t) {
  return f.reduce((e, n) => e + (Number(t[n.key]) ? 1 : 0), 0);
}
function C(t) {
  const e = D(t), n = c(t.rate), a = c(t.sha), s = v(c(t.ot_hours) * n / 8, 2), l = e === 0 && s === 0 ? 0 : v(e * n + s - a, 0);
  return { days: e, otAmount: s, total: l };
}
function I(t) {
  const e = { employees: 0, days: 0, otAmount: 0, sha: 0, total: 0 };
  for (const n of t) {
    const a = C(n);
    (a.days > 0 || c(n.ot_hours) > 0) && (e.employees++, e.sha += c(n.sha)), e.days += a.days, e.otAmount += a.otAmount, e.total += a.total;
  }
  return e;
}
function Y(t = [], e = [], n = {}) {
  const a = new Map(e.map((o) => [o.employee, o])), s = ["grade", "area_of_work", "rate", "ot_hours", "sha", ...f.map((o) => o.key)], l = [], d = t.map((o) => {
    const r = a.get(o.employee);
    if (a.delete(o.employee), !r)
      return e.length && l.push(o.employee_name || o.employee), { ...o, locked: !1 };
    const h = { ...o, locked: !1 };
    for (const i of s) h[i] = r[i] === void 0 ? o[i] : r[i];
    for (const i of Object.keys(o.taken || {})) h[i] = 0;
    return h;
  });
  for (const o of a.values()) D(o) > 0 && d.push({ ...o, locked: !0, employee_name: o.employee_name || (n[o.employee] || {}).worker_name || "", id_no: o.id_no || (n[o.employee] || {}).id_no || "" });
  return d.sort((o, r) => String(o.employee_name || "").toLowerCase().localeCompare(String(r.employee_name || "").toLowerCase())), { rows: d, added: l };
}
const E = (t) => t.employee_name || t.employee;
function J(t, e) {
  return !t.locked && !(t.taken && t.taken[e]);
}
function G(t) {
  if (c(t.rate) < 0) return "Rate can't be negative";
  if (c(t.ot_hours) < 0) return "OT hours can't be negative";
  if (c(t.sha) < 0) return "SHA can't be negative";
  const e = C(t);
  return (e.days > 0 || c(t.ot_hours) > 0) && c(t.rate) > 0 && e.total < 0 ? "SHA is more than the wage" : "";
}
function z(t) {
  const e = [], n = t.filter((a) => D(a) > 0 || c(a.ot_hours) > 0);
  n.length || e.push("Tick attendance for at least one worker.");
  for (const a of n) c(a.rate) <= 0 && e.push("Rate per day is missing for " + E(a) + ".");
  for (const a of t) {
    const s = G(a);
    s && e.push(E(a) + ": " + s);
  }
  return e;
}
function V(t, e = []) {
  const n = {};
  return t.project || (n.project = "Select the project"), t.week_date ? t.project && !e.length && (n.week_date = "There are no Active workers on this project") : n.week_date = "Pick a date in the week", n;
}
function M(t, e) {
  return e === "draft" ? t.status === k || t.status === w : e === "pending" ? t.status === S : e === "approved" ? t.status === _ : e === "submitted" ? t.status === T : e === "cancelled" ? t.status === g : !0;
}
function $(t) {
  const e = { all: 0, draft: 0, pending: 0, approved: 0, submitted: 0, cancelled: 0 };
  for (const n of t) for (const a of ["all", "draft", "pending", "approved", "submitted", "cancelled"]) M(n, a) && e[a]++;
  return e;
}
function q(t, e = L()) {
  const n = () => ({ n: 0, value: 0 }), a = { all: n(), pending: n(), approved: n(), submitted: n(), monthValue: 0, latest: null }, s = String(e).slice(0, 7);
  for (const l of t || []) {
    if (l.status === g) continue;
    const d = c(l.total_amount);
    a.all.n++, a.all.value += d;
    for (const r of ["pending", "approved", "submitted"]) M(l, r) && (a[r].n++, a[r].value += d);
    if (l.status !== T) continue;
    const o = String(l.week_start || "").slice(0, 10);
    o && (o.slice(0, 7) === s && (a.monthValue += d), (!a.latest || o > a.latest.week_start) && (a.latest = { week_start: o, value: d }));
  }
  return a;
}
function Q(t, e) {
  const n = String(e || "").trim().toLowerCase();
  return n ? [t.name, t.status, t.project_label, F(t.week_start)].some((a) => String(a || "").toLowerCase().includes(n)) : !0;
}
function X(t, e) {
  const n = t === k || t === w;
  return {
    canEdit: n,
    canSend: n,
    canApprove: t === S && !!e,
    canSendBack: t === S && !!e,
    canSubmit: t === _,
    canCancel: (t === w || t === _ || t === T) && !!e,
    canAmend: t === g && !!e
  };
}
function Z(t, e = /* @__PURE__ */ new Set()) {
  return t.status === g ? !e.has(t.name) : t.status === k && !t.raised_by;
}
function tt(t) {
  return new Set((t || []).map((e) => e.amends_sheet).filter(Boolean));
}
function et(t, e, n) {
  return {
    doctype: "Labour Attendance Sheet",
    ...t.name ? { name: t.name } : {},
    company: n,
    project: t.project,
    week_start: t.week_date,
    lines: e.map((a) => ({
      employee: a.employee,
      grade: a.grade || "C",
      area_of_work: a.area_of_work || "",
      ...Object.fromEntries(f.map((s) => [s.key, Number(a[s.key]) ? 1 : 0])),
      rate: c(a.rate),
      ot_hours: c(a.ot_hours),
      sha: c(a.sha)
    }))
  };
}
const u = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), m = (t) => Math.round(c(t)).toLocaleString("en-US"), b = (t) => (Math.round(c(t) * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
function nt(t, e, n = "") {
  const a = P(t), s = I(e), l = '<tr><th rowspan="2">S.NO</th><th rowspan="2">NAMES</th><th rowspan="2">ID NO.</th><th rowspan="2">Grade</th><th rowspan="2">AREA OF WORK</th>' + a.map((r) => "<th>" + r + "</th>").join("") + '<th rowspan="2">Days</th><th rowspan="2">Rate</th><th rowspan="2">OT</th><th rowspan="2">OT amount</th><th rowspan="2">SHA</th><th rowspan="2">Total</th><th rowspan="2" class="sg">SIGNATURE</th><th rowspan="2" class="sg">ID NO</th></tr><tr>' + f.map((r) => "<th>" + r.label + "</th>").join("") + "</tr>", d = e.map((r, h) => {
    const i = C(r);
    return "<tr><td>" + (h + 1) + '</td><td class="l">' + u(r.employee_name) + "</td><td>" + u(r.id_no) + "</td><td>" + u(R(r.grade)) + "</td><td>" + u(r.area_of_work) + "</td>" + f.map((x) => "<td>" + (Number(r[x.key]) ? 1 : 0) + "</td>").join("") + "<td>" + i.days + "</td><td>" + m(r.rate) + "</td><td>" + (c(r.ot_hours) ? b(r.ot_hours) : "") + "</td><td>" + b(i.otAmount) + "</td><td>" + m(r.sha) + "</td><td><b>" + m(i.total) + "</b></td><td></td><td></td></tr>";
  }).join(""), o = '<tr class="tt"><td colspan="12" class="l"><b>Total (' + s.employees + " workers)</b></td><td><b>" + s.days + "</b></td><td></td><td></td><td><b>" + b(s.otAmount) + "</b></td><td><b>" + m(s.sha) + "</b></td><td><b>" + m(s.total) + "</b></td><td></td><td></td></tr>";
  return '<!doctype html><html><head><meta charset="utf-8"><title>Weekly wages payment sheet ' + u(U(t)) + "</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:Arial,Helvetica,sans-serif;font-size:11px;margin:0}h1{font-size:13px;text-align:center;text-decoration:underline;margin:0 0 8px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:3px 4px;text-align:center}td.l{text-align:left}th.sg{min-width:70px}tr.tt td{background:#f3f3f3}p.pj{margin:0 0 8px;font-weight:bold;text-align:center}</style></head><body><h1>WEEKLY WAGES PAYMENT SHEET " + u(U(t)) + "</h1>" + (n ? '<p class="pj">PROJECT: ' + u(n) + "</p>" : "") + "<table>" + l + d + o + "</table></body></html>";
}
export {
  _ as A,
  g as C,
  f as D,
  K as G,
  S as P,
  w as S,
  T as a,
  X as b,
  W as c,
  J as d,
  $ as e,
  C as f,
  R as g,
  M as h,
  Q as i,
  Z as j,
  q as k,
  I as l,
  Y as m,
  P as n,
  tt as o,
  nt as p,
  G as r,
  z as s,
  et as t,
  V as v,
  F as w
};
