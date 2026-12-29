const u = ["Finishing", "Structure", "Services", "Site works"], f = /^[A-Z0-9][A-Z0-9-]*$/;
function s(t) {
  return String(t || "").split(/\s+/).filter(Boolean).join(" ");
}
function v(t = []) {
  let e = 0;
  for (const i of t) {
    const n = /^ACT-(\d+)$/.exec(String(i.name || i.activity_code || ""));
    n && (e = Math.max(e, parseInt(n[1], 10)));
  }
  return "ACT-" + String(e + 1).padStart(3, "0");
}
function d(t, e) {
  return e === "active" ? !t.disabled : e === "inactive" ? !!t.disabled : !0;
}
function l(t) {
  const e = { all: t.length, active: 0, inactive: 0 };
  for (const i of t)
    d(i, "active") && e.active++, d(i, "inactive") && e.inactive++;
  return e;
}
function m(t, e) {
  const i = String(e || "").trim().toLowerCase();
  return i ? [t.activity_name, t.name, t.category, t.project_label].some((n) => String(n || "").toLowerCase().includes(i)) : !0;
}
function y(t, e = {}) {
  return e && e[t.name] || "Not used";
}
function p(t = []) {
  const e = {};
  for (const i of t || []) i && i.activity && !e[i.activity] && (e[i.activity] = i.name);
  return e;
}
function C(t = [], e = [], i = "", n = "", c = void 0) {
  const o = new Set((e || []).filter((a) => a.name !== i).map((a) => a.activity));
  return (t || []).filter((a) => a.name === n || !a.disabled && !o.has(a.name) && (c === void 0 || a.project === c));
}
function S(t, e = [], i = "") {
  const n = {}, c = String(t.activity_code || "").trim().toUpperCase(), o = s(t.activity_name);
  if (i || (c ? f.test(c) ? e.some((a) => String(a.name || "").toUpperCase() === c) && (n.activity_code = "Code " + c + " already exists") : n.activity_code = "Invalid code. Use letters, digits and dashes, e.g. ACT-004" : n.activity_code = "Code is required"), t.project || (n.project = "Select the project"), !o) n.activity_name = "Activity name is required";
  else {
    const a = e.find((r) => s(r.activity_name).toLowerCase() === o.toLowerCase() && r.name !== i && (r.project || "") === (t.project || ""));
    a && (n.activity_name = "An activity named " + o + " already exists on this project (" + a.name + ")");
  }
  return u.includes(t.category) || (n.category = "Choose a category"), n;
}
export {
  u as A,
  l as a,
  p as b,
  s as c,
  m as d,
  C as f,
  d as m,
  v as n,
  y as u,
  S as v
};
