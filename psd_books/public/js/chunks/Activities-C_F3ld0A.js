import { _ as ve, y as ue, o as ye, c as o, a as e, u as r, i as v, w as H, B as z, F as _, r as w, d as c, t as a, b as p, D as J, x as P, v as Z, p as T, n as h, J as K, f as q, h as u, g as U, A as Q, e as pe, L as W, a2 as be, k as n } from "./main-CRpLgag2.js";
import { b as X } from "./format-BcJZDVG4.js";
import { o as ee } from "./userNames-ChZYF-rv.js";
import { A as te, b as me, n as fe, v as _e, c as he, u as se, a as ge, m as ke, d as Ce } from "./labourActivity-zOOMHRzO.js";
const we = { class: "list-page" }, Te = { class: "sales-toolbar" }, Ae = { class: "sales-search" }, je = ["innerHTML"], xe = { class: "sales-pills" }, Le = ["onClick"], Me = {
  class: "cust-toolbar-right",
  style: { "margin-left": "auto" }
}, He = ["innerHTML"], $e = ["disabled", "title"], De = ["innerHTML"], Ee = {
  class: "bk-kpi-grid bk-kpi-grid-4",
  style: { "margin-bottom": "18px" }
}, Ne = { class: "bk-kpi-inner" }, Se = ["innerHTML"], Oe = { class: "bk-kpi-body" }, Ue = { class: "bk-kpi-label" }, Be = {
  key: 0,
  class: "b-shimmer",
  style: { width: "64px", height: "22px", "margin-top": "2px", "border-radius": "4px" }
}, Ie = { class: "bk-kpi-trend bk-trend-neutral" }, Fe = { class: "inv-table-wrap" }, Ve = { class: "inv-table" }, ze = { key: 1 }, Pe = {
  colspan: "7",
  class: "vt-empty"
}, qe = { class: "vt-empty-title" }, Re = { class: "vt-empty-sub" }, Ye = ["disabled"], Ge = ["innerHTML"], Je = ["onClick"], Ze = { class: "vt-td vt-td-mono" }, Ke = { class: "vt-td" }, Qe = { class: "vt-vendor-name inv-customer" }, We = { class: "vt-td" }, Xe = { class: "vt-badge vt-badge-blue" }, et = { class: "vt-td" }, tt = { class: "vt-actions" }, st = ["disabled", "title", "onClick"], it = ["innerHTML"], at = ["disabled", "title", "onClick"], nt = ["disabled", "title", "onClick"], lt = ["innerHTML"], ot = {
  key: 0,
  class: "vt-footer"
}, dt = {
  class: "inv-dh",
  style: { background: "linear-gradient(135deg,#0f766e,#115e59)", padding: "18px 24px" }
}, ct = { class: "cust-drawer-header-left" }, rt = {
  class: "cust-drawer-icon",
  style: { color: "#fff" }
}, vt = ["innerHTML"], ut = { class: "inv-dh-title" }, yt = { class: "cust-drawer-sub" }, pt = ["innerHTML"], bt = {
  class: "inv-dbody",
  style: { padding: "24px", "overflow-y": "auto", flex: "1" }
}, mt = { class: "inv-fg inv-fg2" }, ft = {
  class: "inv-field",
  style: { "grid-column": "span 2" }
}, _t = ["value"], ht = {
  key: 0,
  class: "ct-err"
}, gt = {
  key: 1,
  class: "ct-hint"
}, kt = { class: "inv-field" }, Ct = ["readonly"], wt = {
  key: 0,
  class: "ct-err"
}, Tt = {
  key: 1,
  class: "ct-hint"
}, At = { class: "inv-field" }, jt = ["value"], xt = {
  key: 0,
  class: "ct-err"
}, Lt = {
  class: "inv-field",
  style: { "grid-column": "span 2" }
}, Mt = {
  key: 0,
  class: "ct-err"
}, Ht = {
  key: 0,
  class: "inv-view-footer"
}, $t = {
  class: "inv-dfooter",
  style: { "border-top": "1px solid #e8ecf0", padding: "14px 24px", background: "#fafbfd" }
}, Dt = ["disabled"], Et = ["innerHTML"], Nt = {
  class: "nim-dialog",
  style: { "max-width": "420px" }
}, St = {
  class: "nim-header",
  style: { background: "linear-gradient(135deg,#dc2626,#b91c1c)" }
}, Ot = { class: "nim-header-left" }, Ut = {
  class: "nim-header-icon",
  style: { color: "#fff" }
}, Bt = ["innerHTML"], It = ["innerHTML"], Ft = {
  class: "nim-body",
  style: { padding: "20px 24px" }
}, Vt = { style: { "font-size": "14px", color: "#374151", "line-height": "1.6" } }, zt = { class: "inv-dfooter" }, Pt = ["disabled"], qt = ["innerHTML"], B = "Labour Activity", Rt = {
  __name: "Activities",
  setup(Yt) {
    const { toast: b } = ue(), ie = [{ k: "all", l: "All" }, { k: "active", l: "Active" }, { k: "inactive", l: "Inactive" }], m = u([]), I = u([]), $ = u({}), A = u(!0), k = u(""), g = u("all"), f = u(!1), y = u("add"), j = u(!1), C = u(!1), x = u(null), L = u(!1), F = u(""), d = Q({}), l = Q({});
    function ae() {
      return {
        name: "",
        activity_code: "",
        project: "",
        activity_name: "",
        category: te[0],
        owner: "",
        creation: "",
        modified: "",
        modified_by: ""
      };
    }
    function R(i) {
      Object.keys(d).forEach((t) => delete d[t]), Object.keys(l).forEach((t) => delete l[t]), Object.assign(l, ae(), i || {});
    }
    const ne = U(() => I.value.filter((i) => i.status !== "Closed" || i.name === l.project)), D = (i) => se(i, $.value) !== "Not used", E = U(() => ge(m.value)), V = U(
      () => m.value.filter((i) => ke(i, g.value) && Ce(i, k.value))
    ), le = U(() => [
      {
        key: "total",
        label: "Total Activities",
        value: E.value.all,
        sub: "all activities",
        icon: v("stack", 18),
        color: "#2563eb",
        iconBg: "#eff6ff",
        valueClass: "bk-kpi-blue"
      },
      {
        key: "active",
        label: "Active",
        value: E.value.active,
        sub: "can be put on a contract",
        icon: v("check", 18),
        color: "#16a34a",
        iconBg: "#f0fdf4",
        valueClass: "bk-kpi-green"
      },
      {
        key: "inactive",
        label: "Inactive",
        value: E.value.inactive,
        sub: "hidden from new contracts",
        icon: v("x", 18),
        color: "#d97706",
        iconBg: "#fff7ed",
        valueClass: "bk-kpi-amber"
      },
      {
        key: "used",
        label: "Used on Contracts",
        value: m.value.filter(D).length,
        sub: "can’t be deleted",
        icon: v("alert", 18),
        color: "#7c3aed",
        iconBg: "#f5f3ff",
        valueClass: ""
      }
    ]);
    function N(i) {
      return d[i] ? "border-color:#dc2626;background:#fff5f5" : "";
    }
    async function M() {
      A.value = !0;
      try {
        const [i, t] = await Promise.all([q(B, {
          fields: ["name", "activity_code", "project", "activity_name", "category", "disabled", "owner", "creation", "modified", "modified_by"],
          order: "creation desc",
          limit: 500
        }), q("Project", { fields: ["name", "project_name", "status"], limit: 1e3 })]);
        I.value = t || [];
        const S = Object.fromEntries(I.value.map((s) => [s.name, s.project_name || s.name]));
        m.value = (i || []).map((s) => ({ ...s, project_label: s.project ? S[s.project] || s.project : "" }));
        try {
          $.value = me(await q("Labour Contract", { fields: ["name", "activity"], limit: 1e3 }));
        } catch {
          $.value = {};
        }
      } catch (i) {
        b("Failed to load activities: " + (i.message || i), "error");
      } finally {
        A.value = !1;
      }
    }
    function Y() {
      R({ activity_code: fe(m.value) }), y.value = "add", f.value = !0;
    }
    function G(i) {
      R({ ...i }), y.value = "edit", f.value = !0;
    }
    async function oe() {
      const i = _e(l, m.value, y.value === "edit" ? l.name : "");
      if (Object.keys(d).forEach((t) => delete d[t]), Object.assign(d, i), Object.keys(i).length) {
        b(Object.values(i)[0], "error");
        return;
      }
      j.value = !0;
      try {
        const t = await pe();
        await W({
          doctype: B,
          ...y.value === "edit" ? { name: l.name } : { activity_code: l.activity_code.trim().toUpperCase() },
          company: t,
          project: l.project,
          activity_name: he(l.activity_name),
          category: l.category
        }), b(y.value === "edit" ? "Activity updated" : "Activity added"), f.value = !1, await M();
      } catch (t) {
        b(t.message || "Could not save activity", "error");
      } finally {
        j.value = !1;
      }
    }
    async function de(i) {
      F.value = i.name;
      try {
        await W({ doctype: B, name: i.name, disabled: i.disabled ? 0 : 1 }), b(i.disabled ? "Activity activated" : "Activity deactivated"), await M();
      } catch (t) {
        b(t.message || "Could not update activity", "error");
      } finally {
        F.value = "";
      }
    }
    function ce(i) {
      x.value = i, C.value = !0;
    }
    async function re() {
      if (x.value) {
        L.value = !0;
        try {
          await be(B, x.value.name), b("Activity deleted"), C.value = !1, x.value = null, await M();
        } catch (i) {
          b(i.message || "Could not delete activity", "error");
        } finally {
          L.value = !1;
        }
      }
    }
    return ye(M), (i, t) => {
      var S;
      return n(), o("div", we, [
        e("div", Te, [
          e("div", Ae, [
            e("span", {
              innerHTML: r(v)("search", 13),
              style: { color: "#9ca3af", "flex-shrink": "0" }
            }, null, 8, je),
            H(e("input", {
              "onUpdate:modelValue": t[0] || (t[0] = (s) => k.value = s),
              placeholder: "Search activities…",
              class: "sales-search-input",
              autocomplete: "off"
            }, null, 512), [
              [z, k.value]
            ])
          ]),
          e("div", xe, [
            (n(), o(_, null, w(ie, (s) => e("button", {
              key: s.k,
              class: h(["sales-pill", { active: g.value === s.k }]),
              onClick: (O) => g.value = s.k
            }, [
              c(a(s.l) + " ", 1),
              e("span", {
                class: h(["sales-pill-count", g.value === s.k ? "" : "zb-pc-muted"])
              }, a(E.value[s.k]), 3)
            ], 10, Le)), 64))
          ]),
          e("div", Me, [
            e("button", {
              class: "sales-btn-ghost",
              onClick: M,
              title: "Refresh"
            }, [
              e("span", {
                innerHTML: r(v)("refresh", 13)
              }, null, 8, He),
              t[16] || (t[16] = c(" Refresh", -1))
            ]),
            e("button", {
              class: "sales-btn-primary",
              disabled: !i.$canCreate("admin"),
              title: i.$canCreate("admin") ? "" : "Not permitted",
              onClick: Y
            }, [
              e("span", {
                innerHTML: r(v)("plus", 13)
              }, null, 8, De),
              t[17] || (t[17] = c(" New Activity", -1))
            ], 8, $e)
          ])
        ]),
        e("div", Ee, [
          (n(!0), o(_, null, w(le.value, (s) => (n(), o("div", {
            key: s.key,
            class: "bk-kpi-card"
          }, [
            e("div", Ne, [
              e("div", {
                class: "bk-kpi-icon",
                style: T({ background: s.iconBg })
              }, [
                e("span", {
                  innerHTML: s.icon,
                  style: T({ color: s.color })
                }, null, 12, Se)
              ], 4),
              e("div", Oe, [
                e("div", Ue, a(s.label), 1),
                e("div", {
                  class: h(["bk-kpi-value", s.valueClass])
                }, [
                  A.value ? (n(), o("div", Be)) : (n(), o(_, { key: 1 }, [
                    c(a(s.value), 1)
                  ], 64))
                ], 2),
                e("div", Ie, a(s.sub), 1)
              ])
            ])
          ]))), 128))
        ]),
        e("div", Fe, [
          e("table", Ve, [
            t[21] || (t[21] = e("thead", null, [
              e("tr", null, [
                e("th", { class: "vt-th" }, "Code"),
                e("th", { class: "vt-th" }, "Project"),
                e("th", { class: "vt-th" }, "Activity"),
                e("th", { class: "vt-th" }, "Category"),
                e("th", { class: "vt-th" }, "Used on Contract"),
                e("th", { class: "vt-th" }, "Status"),
                e("th", { class: "vt-th vt-th-actions" }, "Actions")
              ])
            ], -1)),
            e("tbody", null, [
              A.value ? (n(), o(_, { key: 0 }, w(6, (s) => e("tr", {
                key: s,
                class: "vt-row-shimmer"
              }, [...t[18] || (t[18] = [
                e("td", { colspan: "7" }, [
                  e("div", {
                    class: "shimmer",
                    style: { height: "12px", "border-radius": "3px", width: "65%" }
                  })
                ], -1)
              ])])), 64)) : V.value.length ? (n(!0), o(_, { key: 2 }, w(V.value, (s) => (n(), o("tr", {
                key: s.name,
                class: h(["inv-row", s.disabled ? "vt-row-disabled" : ""]),
                onClick: (O) => G(s)
              }, [
                e("td", Ze, a(s.name), 1),
                e("td", {
                  class: h(["vt-td", s.project_label ? "" : "vt-td-secondary"])
                }, a(s.project_label || "—"), 3),
                e("td", Ke, [
                  e("div", Qe, a(s.activity_name || s.name), 1)
                ]),
                e("td", We, [
                  e("span", Xe, a(s.category || "—"), 1)
                ]),
                e("td", {
                  class: h(["vt-td", D(s) ? "" : "vt-td-secondary"])
                }, a(r(se)(s, $.value)), 3),
                e("td", et, [
                  e("span", {
                    class: h(["inv-status-badge", s.disabled ? "vt-badge-red" : "vt-badge-green"])
                  }, [
                    t[20] || (t[20] = e("span", { class: "vt-badge-dot" }, null, -1)),
                    c(a(s.disabled ? "Inactive" : "Active"), 1)
                  ], 2)
                ]),
                e("td", {
                  class: "vt-td vt-td-actions",
                  onClick: t[1] || (t[1] = P(() => {
                  }, ["stop"]))
                }, [
                  e("div", tt, [
                    e("button", {
                      class: "inv-act-btn vt-act-edit",
                      disabled: !i.$canEdit("admin"),
                      title: i.$canEdit("admin") ? "Edit" : "Not permitted",
                      onClick: (O) => G(s)
                    }, [
                      e("span", {
                        innerHTML: r(v)("edit", 13)
                      }, null, 8, it)
                    ], 8, st),
                    e("button", {
                      class: "inv-act-btn",
                      disabled: !i.$canEdit("admin") || F.value === s.name,
                      title: s.disabled ? "Activate" : "Deactivate",
                      onClick: (O) => de(s),
                      style: { "font-size": "11.5px", "font-weight": "600", padding: "0 8px", width: "auto" }
                    }, a(s.disabled ? "Activate" : "Deactivate"), 9, at),
                    e("button", {
                      class: "inv-act-btn vt-act-del",
                      disabled: !i.$canDelete("admin") || D(s),
                      title: i.$canDelete("admin") ? D(s) ? "Used on a contract. Deactivate instead." : "Delete" : "Not permitted",
                      onClick: (O) => ce(s)
                    }, [
                      e("span", {
                        innerHTML: r(v)("trash", 13)
                      }, null, 8, lt)
                    ], 8, nt)
                  ])
                ])
              ], 10, Je))), 128)) : (n(), o("tr", ze, [
                e("td", Pe, [
                  e("div", qe, a(k.value || g.value !== "all" ? "No results found" : "No activities yet"), 1),
                  e("div", Re, a(k.value || g.value !== "all" ? "Try adjusting your search or filter" : "Add your first activity to get started"), 1),
                  !k.value && g.value === "all" ? (n(), o("button", {
                    key: 0,
                    class: "nim-btn nim-btn-primary",
                    disabled: !i.$canCreate("admin"),
                    style: { "margin-top": "14px" },
                    onClick: Y
                  }, [
                    e("span", {
                      innerHTML: r(v)("plus", 13)
                    }, null, 8, Ge),
                    t[19] || (t[19] = c(" New Activity", -1))
                  ], 8, Ye)) : p("", !0)
                ])
              ]))
            ])
          ]),
          !A.value && m.value.length ? (n(), o("div", ot, [
            t[22] || (t[22] = c("Showing ", -1)),
            e("strong", null, a(V.value.length), 1),
            t[23] || (t[23] = c(" of ", -1)),
            e("strong", null, a(m.value.length), 1),
            t[24] || (t[24] = c(" activities", -1))
          ])) : p("", !0)
        ]),
        t[34] || (t[34] = e("p", { style: { margin: "10px 4px", "font-size": "12px", color: "#6b7280" } }, "Only active activities of the contract's project appear when you create a contract. An activity belongs to one project and can be used on one contract only, so create a new activity for each contract. An activity used on a contract can be deactivated but not deleted.", -1)),
        (n(), J(K, { to: "body" }, [
          f.value ? (n(), o("div", {
            key: 0,
            class: "inv-drawer-bg",
            onClick: t[12] || (t[12] = P((s) => f.value = !1, ["self"]))
          }, [
            e("div", {
              class: h(["inv-drawer-panel", { open: f.value }]),
              style: { width: "480px", "max-width": "98vw" }
            }, [
              e("div", dt, [
                e("div", ct, [
                  e("div", rt, [
                    e("span", {
                      innerHTML: r(v)("stack", 16)
                    }, null, 8, vt)
                  ]),
                  e("div", null, [
                    e("div", ut, a(y.value === "add" ? "New Activity" : "Edit Activity"), 1),
                    e("div", yt, a(y.value === "edit" ? l.name : "A kind of work that can be contracted out"), 1)
                  ])
                ]),
                e("button", {
                  class: "inv-dclose",
                  style: { background: "rgba(255,255,255,.15)", border: "none", cursor: "pointer", color: "#fff", width: "30px", height: "30px", "border-radius": "8px", display: "grid", "place-items": "center" },
                  onClick: t[2] || (t[2] = (s) => f.value = !1),
                  innerHTML: r(v)("x", 15)
                }, null, 8, pt)
              ]),
              e("div", bt, [
                t[30] || (t[30] = e("div", {
                  class: "inv-sec-lbl",
                  style: { "margin-top": "0" }
                }, "Activity", -1)),
                e("div", mt, [
                  e("div", ft, [
                    t[26] || (t[26] = e("label", { class: "inv-lbl" }, [
                      c("Project "),
                      e("span", { class: "nim-req" }, "*")
                    ], -1)),
                    H(e("select", {
                      "onUpdate:modelValue": t[3] || (t[3] = (s) => l.project = s),
                      class: "inv-fi",
                      style: T(N("project")),
                      onChange: t[4] || (t[4] = (s) => {
                        delete d.project, delete d.activity_name;
                      })
                    }, [
                      t[25] || (t[25] = e("option", { value: "" }, "Select project", -1)),
                      (n(!0), o(_, null, w(ne.value, (s) => (n(), o("option", {
                        key: s.name,
                        value: s.name
                      }, a(s.project_name || s.name), 9, _t))), 128))
                    ], 36), [
                      [Z, l.project]
                    ]),
                    d.project ? (n(), o("div", ht, a(d.project), 1)) : (n(), o("div", gt, "The activity can only be used on a contract of this project."))
                  ]),
                  e("div", kt, [
                    t[27] || (t[27] = e("label", { class: "inv-lbl" }, [
                      c("Code "),
                      e("span", { class: "nim-req" }, "*")
                    ], -1)),
                    H(e("input", {
                      "onUpdate:modelValue": t[5] || (t[5] = (s) => l.activity_code = s),
                      class: "inv-fi",
                      style: T(N("activity_code")),
                      readonly: y.value === "edit",
                      maxlength: "20",
                      placeholder: "ACT-004",
                      onInput: t[6] || (t[6] = (s) => {
                        l.activity_code = l.activity_code.toUpperCase().replace(/[^A-Z0-9-]/g, ""), delete d.activity_code;
                      })
                    }, null, 44, Ct), [
                      [z, l.activity_code]
                    ]),
                    d.activity_code ? (n(), o("div", wt, a(d.activity_code), 1)) : y.value === "edit" ? (n(), o("div", Tt, "The code can’t be changed once saved.")) : p("", !0)
                  ]),
                  e("div", At, [
                    t[28] || (t[28] = e("label", { class: "inv-lbl" }, [
                      c("Category "),
                      e("span", { class: "nim-req" }, "*")
                    ], -1)),
                    H(e("select", {
                      "onUpdate:modelValue": t[7] || (t[7] = (s) => l.category = s),
                      class: "inv-fi",
                      style: T(N("category")),
                      onChange: t[8] || (t[8] = (s) => delete d.category)
                    }, [
                      (n(!0), o(_, null, w(r(te), (s) => (n(), o("option", {
                        key: s,
                        value: s
                      }, a(s), 9, jt))), 128))
                    ], 36), [
                      [Z, l.category]
                    ]),
                    d.category ? (n(), o("div", xt, a(d.category), 1)) : p("", !0)
                  ]),
                  e("div", Lt, [
                    t[29] || (t[29] = e("label", { class: "inv-lbl" }, [
                      c("Activity Name "),
                      e("span", { class: "nim-req" }, "*")
                    ], -1)),
                    H(e("input", {
                      "onUpdate:modelValue": t[9] || (t[9] = (s) => l.activity_name = s),
                      class: "inv-fi",
                      style: T(N("activity_name")),
                      placeholder: "Painting house",
                      onInput: t[10] || (t[10] = (s) => delete d.activity_name)
                    }, null, 36), [
                      [z, l.activity_name]
                    ]),
                    d.activity_name ? (n(), o("div", Mt, a(d.activity_name), 1)) : p("", !0)
                  ])
                ]),
                y.value === "edit" && l.owner ? (n(), o("div", Ht, [
                  c(" Created by " + a(r(ee)(l.owner)) + " on " + a(r(X)(l.creation)) + " ", 1),
                  l.modified_by ? (n(), o(_, { key: 0 }, [
                    c(" · Last modified by " + a(r(ee)(l.modified_by)) + " on " + a(r(X)(l.modified)), 1)
                  ], 64)) : p("", !0)
                ])) : p("", !0)
              ]),
              e("div", $t, [
                e("button", {
                  class: "form-btn form-btn-outline",
                  onClick: t[11] || (t[11] = (s) => f.value = !1)
                }, "Cancel"),
                e("button", {
                  class: "form-btn form-btn-primary",
                  onClick: oe,
                  disabled: j.value || !(y.value === "edit" ? i.$canEdit("admin") : i.$canCreate("admin"))
                }, [
                  j.value ? (n(), o("span", {
                    key: 0,
                    innerHTML: r(v)("refresh", 13),
                    style: { animation: "spin 1s linear infinite" }
                  }, null, 8, Et)) : p("", !0),
                  c(" " + a(j.value ? "Saving…" : y.value === "add" ? "Save Activity" : "Save Changes"), 1)
                ], 8, Dt)
              ])
            ], 2)
          ])) : p("", !0)
        ])),
        (n(), J(K, { to: "body" }, [
          C.value ? (n(), o("div", {
            key: 0,
            class: "nim-overlay",
            onClick: t[15] || (t[15] = P((s) => C.value = !1, ["self"]))
          }, [
            e("div", Nt, [
              e("div", St, [
                e("div", Ot, [
                  e("div", Ut, [
                    e("span", {
                      innerHTML: r(v)("trash", 16)
                    }, null, 8, Bt)
                  ]),
                  t[31] || (t[31] = e("div", { class: "nim-header-title" }, "Delete Activity?", -1))
                ]),
                e("button", {
                  class: "nim-close",
                  onClick: t[13] || (t[13] = (s) => C.value = !1),
                  innerHTML: r(v)("x", 15)
                }, null, 8, It)
              ]),
              e("div", Ft, [
                e("p", Vt, [
                  t[32] || (t[32] = c(" Are you sure you want to delete ", -1)),
                  e("strong", null, a((S = x.value) == null ? void 0 : S.activity_name), 1),
                  t[33] || (t[33] = c("? This action cannot be undone. An activity used on a contract can only be deactivated. ", -1))
                ])
              ]),
              e("div", zt, [
                e("button", {
                  class: "form-btn form-btn-outline",
                  onClick: t[14] || (t[14] = (s) => C.value = !1)
                }, "Cancel"),
                e("button", {
                  onClick: re,
                  disabled: L.value || !i.$canDelete("admin"),
                  style: { height: "37px", padding: "0 18px", "border-radius": "8px", "font-size": "13.5px", "font-weight": "600", cursor: "pointer", "font-family": "inherit", border: "none", background: "#dc2626", color: "#fff", display: "inline-flex", "align-items": "center", gap: "6px" }
                }, [
                  L.value ? (n(), o("span", {
                    key: 0,
                    innerHTML: r(v)("refresh", 13),
                    style: { animation: "spin 1s linear infinite" }
                  }, null, 8, qt)) : p("", !0),
                  c(" " + a(L.value ? "Deleting…" : "Yes, Delete"), 1)
                ], 8, Pt)
              ])
            ])
          ])) : p("", !0)
        ]))
      ]);
    };
  }
}, Qt = /* @__PURE__ */ ve(Rt, [["__scopeId", "data-v-e04abf1a"]]);
export {
  Qt as default
};
