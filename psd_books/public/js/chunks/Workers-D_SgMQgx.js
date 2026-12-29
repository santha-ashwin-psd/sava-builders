import { _ as fe, y as ye, o as _e, m as we, c as r, a as t, u, i as d, w as Q, B as X, F as C, r as P, d as p, E as ge, b as T, x as V, t as v, n as b, p as he, e as ae, f as oe, h as c, g as H, k as m, a2 as Le, L as Ce, a3 as Te } from "./main-CRpLgag2.js";
import { P as Me } from "./Pagination-CNc5_trT.js";
import { c as Se } from "./labourAttendance-C9YDodnm.js";
const He = { class: "list-page em-page" }, je = { class: "em-toolbar" }, De = { class: "em-search" }, xe = ["innerHTML"], $e = {
  class: "em-tabs",
  role: "tablist"
}, Ne = ["aria-selected", "onClick"], Ue = {
  key: 0,
  class: "em-tab-count"
}, Ae = { class: "em-actions" }, Ee = ["disabled"], Ie = ["innerHTML"], Ke = ["disabled"], Re = ["innerHTML"], We = ["disabled", "title"], Fe = ["innerHTML"], Pe = { class: "em-card-table" }, Ve = { class: "em-scroll" }, ze = { class: "em-tbl" }, Be = ["innerHTML"], Oe = ["innerHTML"], qe = ["innerHTML"], Ge = ["innerHTML"], Je = ["innerHTML"], Qe = ["innerHTML"], Xe = { key: 1 }, Ye = {
  colspan: "7",
  class: "em-empty"
}, Ze = ["disabled"], et = ["innerHTML"], tt = ["onClick"], st = { class: "em-id" }, lt = ["onClick"], nt = ["onClick"], at = ["onClick"], ot = ["onClick"], it = ["onClick"], rt = ["onClick", "disabled"], ut = ["innerHTML"], dt = ["onClick", "disabled", "title"], ct = ["innerHTML"], mt = {
  key: 0,
  class: "em-foot"
}, vt = {
  class: "em-card",
  role: "dialog",
  "aria-modal": "true",
  "aria-labelledby": "wk-dlg-title"
}, pt = { class: "em-head" }, kt = ["innerHTML"], bt = { class: "em-head-text" }, ft = {
  id: "wk-dlg-title",
  class: "em-title"
}, yt = { class: "em-subtitle" }, _t = ["innerHTML"], wt = { class: "em-group" }, gt = ["innerHTML"], ht = ["aria-expanded"], Lt = { class: "em-group" }, Ct = { class: "em-field" }, Tt = ["innerHTML"], Mt = { class: "em-group" }, St = { class: "em-field" }, Ht = ["innerHTML"], jt = { class: "em-group" }, Dt = ["innerHTML"], xt = ["aria-expanded"], $t = { class: "em-group" }, Nt = { class: "em-field" }, Ut = ["innerHTML"], At = ["value"], Et = { class: "em-group" }, It = ["aria-expanded"], Kt = { class: "em-form-actions" }, Rt = ["disabled"], Wt = ["innerHTML"], Ft = ["aria-selected", "onMouseenter", "onClick"], Pt = { class: "em-dd-label" }, Vt = ["innerHTML"], Y = "Labour Worker", zt = {
  __name: "Workers",
  setup(Bt) {
    const ie = (s) => Number(s) > 0 ? Number(s).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—", j = (s) => s === "Skilled" ? "SK" : s === "Unskilled" ? "USK" : s || "", { toast: y } = ye(), { confirm: re } = Te(), D = c([]), x = c([]), M = c(!1), $ = c(""), g = c("all"), z = c(1), N = c(25), U = c("worker_name"), A = c(1), S = c(!1), _ = c(!1), E = c(!1), o = c(B()), ue = [
      { key: "all", label: "All" },
      { key: "Active", label: "Active" },
      { key: "Inactive", label: "Inactive" }
    ];
    function B() {
      return { worker_name: "", id_no: "", project: "", skill: "Unskilled", rate: "", status: "Active" };
    }
    const de = H(() => {
      const s = { Active: 0, Inactive: 0 };
      for (const e of D.value) s[e.status === "Inactive" ? "Inactive" : "Active"]++;
      return s;
    }), O = H(() => {
      let s = D.value;
      g.value !== "all" && (s = s.filter((l) => (l.status || "Active") === g.value));
      const e = $.value.trim().toLowerCase();
      return e && (s = s.filter((l) => (l.id_no || "").toLowerCase().includes(e) || (l.worker_name || "").toLowerCase().includes(e) || (l.project_label || "").toLowerCase().includes(e) || (l.skill || "").toLowerCase().includes(e) || j(l.skill).toLowerCase().includes(e))), s;
    }), I = H(() => {
      const s = U.value, e = A.value;
      return [...O.value].sort((l, n) => String(l[s] ?? "").localeCompare(String(n[s] ?? ""), void 0, { numeric: !0 }) * e);
    }), ce = H(() => {
      const s = (z.value - 1) * N.value;
      return I.value.slice(s, s + N.value);
    });
    function h(s) {
      U.value === s ? A.value *= -1 : (U.value = s, A.value = 1);
    }
    function L(s) {
      return U.value !== s ? "" : A.value === 1 ? "&#9650;" : "&#9660;";
    }
    async function K() {
      M.value = !0;
      try {
        const s = await ae(), [e, l] = await Promise.all([
          oe(Y, {
            fields: ["name", "worker_name", "id_no", "project", "skill", "rate", "status", "company"],
            filters: s ? [["company", "=", s]] : [],
            order: "worker_name asc",
            limit: 1e3
          }),
          oe("Project", { fields: ["name", "project_name", "status"], limit: 1e3 })
        ]);
        x.value = l || [];
        const n = Object.fromEntries(x.value.map((i) => [i.name, i.project_name || i.name]));
        D.value = (e || []).map((i) => ({ ...i, project_label: i.project ? n[i.project] || i.project : "" }));
      } catch (s) {
        y.error("Failed to load workers: " + s.message), D.value = [];
      } finally {
        M.value = !1;
      }
    }
    function Z() {
      _.value = !1, o.value = B(), S.value = !0;
    }
    function w(s) {
      _.value = !0, o.value = { ...B(), ...s, id_no: s.id_no || "", project: s.project || "", skill: s.skill || "Unskilled", rate: Number(s.rate) > 0 ? String(s.rate) : "", status: s.status || "Active" }, S.value = !0;
    }
    function q() {
      a.value = null, S.value = !1;
    }
    const a = c(null), ee = c({}), f = c(-1), R = H(() => {
      const s = a.value;
      return s === "skill" ? [{ value: "Skilled", label: "SK" }, { value: "Unskilled", label: "USK" }] : s === "project" ? [...x.value.filter((e) => e.status !== "Closed" || e.name === o.value.project).map((e) => ({ value: e.name, label: e.project_name || e.name }))] : s === "status" ? [{ value: "Active", label: "Active", dot: "is-active" }, { value: "Inactive", label: "Inactive", dot: "is-inactive" }] : [];
    });
    function G(s) {
      const e = o.value[s];
      if (s === "status") return e || "Active";
      if (s === "skill") return j(e || "Unskilled");
      if (s === "project") {
        const l = x.value.find((n) => n.name === e);
        return l ? l.project_name || l.name : "Select project";
      }
      return e || "";
    }
    function W(s, e) {
      if (a.value === s) {
        a.value = null;
        return;
      }
      const n = e.currentTarget.closest(".em-field").getBoundingClientRect(), i = 260, k = window.innerHeight - n.bottom - 12, F = k < Math.min(i, 180) && n.top > k;
      ee.value = {
        left: n.left + "px",
        width: n.width + "px",
        maxHeight: Math.max(120, Math.min(i, F ? n.top - 12 : k)) + "px",
        ...F ? { bottom: window.innerHeight - n.top + 6 + "px" } : { top: n.bottom + 6 + "px" }
      }, a.value = s;
      const ne = R.value.findIndex((be) => String(be.value) === String(o.value[s] ?? ""));
      f.value = ne >= 0 ? ne : 0;
    }
    function te(s) {
      o.value[a.value] = s.value, a.value = null;
    }
    function J(s, e) {
      if (a.value !== s) {
        ["ArrowDown", "ArrowUp"].includes(e.key) && (e.preventDefault(), W(s, e));
        return;
      }
      const l = R.value.length;
      if (e.key === "ArrowDown")
        e.preventDefault(), f.value = (f.value + 1) % l;
      else if (e.key === "ArrowUp")
        e.preventDefault(), f.value = (f.value - 1 + l) % l;
      else if (e.key === "Enter") {
        e.preventDefault();
        const n = R.value[f.value];
        n && te(n);
      } else e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), a.value = null) : e.key === "Tab" && (a.value = null);
    }
    function se(s) {
      a.value && !s.target.closest(".em-dd") && !s.target.closest(".em-field-select") && (a.value = null);
    }
    function le(s) {
      a.value && !(s.target.closest && s.target.closest(".em-dd")) && (a.value = null);
    }
    function me(s) {
      const e = Se(s.target.value);
      s.target.value = e, o.value.rate = e;
    }
    async function ve() {
      const s = o.value;
      if (!s.project) {
        y.error("Select the Project");
        return;
      }
      if (!(Number(s.rate) > 0)) {
        y.error("Enter the Rate/Day (a number above 0)");
        return;
      }
      E.value = !0;
      try {
        const e = {
          doctype: Y,
          worker_name: (s.worker_name || "").trim(),
          id_no: (s.id_no || "").trim() || null,
          project: s.project || null,
          skill: s.skill || "Unskilled",
          rate: Number(s.rate),
          status: s.status || "Active"
        };
        _.value ? e.name = s.name : e.company = await ae(), await Ce(e), y.success(_.value ? "Worker updated" : "Worker created"), S.value = !1, await K();
      } catch (e) {
        y.error("Failed to save worker: " + e.message);
      } finally {
        E.value = !1;
      }
    }
    async function pe(s) {
      if (await re({
        title: "Delete worker?",
        body: `Delete ${s.worker_name} (${s.name})? This can't be undone. A worker already on a wages sheet can't be deleted: mark the worker Inactive instead.`,
        okLabel: "Delete",
        okStyle: "danger"
      }))
        try {
          await Le(Y, s.name), y.success("Worker deleted"), await K();
        } catch (l) {
          y.error("Failed to delete worker: " + l.message);
        }
    }
    function ke() {
      const s = ["ID No.", "Name", "Project", "SK / USK", "Rate/Day (KES)", "Status"], e = O.value.map((k) => [k.id_no || "", k.worker_name, k.project_label || "", j(k.skill), Number(k.rate) > 0 ? k.rate : "", k.status || "Active"]), l = [s, ...e].map((k) => k.map((F) => `"${String(F ?? "").replace(/"/g, '""')}"`).join(",")).join(`
`), n = URL.createObjectURL(new Blob([l], { type: "text/csv;charset=utf-8;" })), i = document.createElement("a");
      i.href = n, i.download = "workers.csv", i.click(), URL.revokeObjectURL(n);
    }
    return _e(() => {
      K(), document.addEventListener("mousedown", se), window.addEventListener("scroll", le, !0), window.addEventListener("resize", () => {
        a.value = null;
      });
    }), we(() => {
      document.removeEventListener("mousedown", se), window.removeEventListener("scroll", le, !0);
    }), (s, e) => (m(), r("div", He, [
      t("div", je, [
        t("label", De, [
          t("span", {
            innerHTML: u(d)("search", 16),
            class: "em-search-ico"
          }, null, 8, xe),
          Q(t("input", {
            "onUpdate:modelValue": e[0] || (e[0] = (l) => $.value = l),
            placeholder: "Search workers...",
            class: "em-search-input",
            "aria-label": "Search workers"
          }, null, 512), [
            [X, $.value]
          ])
        ]),
        t("div", $e, [
          (m(), r(C, null, P(ue, (l) => t("button", {
            key: l.key,
            type: "button",
            role: "tab",
            class: b(["em-tab", { active: g.value === l.key }]),
            "aria-selected": g.value === l.key,
            onClick: (n) => g.value = l.key
          }, [
            p(v(l.label) + " ", 1),
            l.key !== "all" ? (m(), r("span", Ue, v(de.value[l.key] || 0), 1)) : T("", !0)
          ], 10, Ne)), 64))
        ]),
        t("div", Ae, [
          t("button", {
            type: "button",
            class: "em-btn em-btn-icon",
            onClick: K,
            title: "Refresh",
            "aria-label": "Refresh",
            disabled: M.value
          }, [
            t("span", {
              innerHTML: u(d)("refresh", 16)
            }, null, 8, Ie)
          ], 8, Ee),
          t("button", {
            type: "button",
            class: "em-btn em-btn-ghost",
            onClick: ke,
            disabled: !O.value.length
          }, [
            t("span", {
              innerHTML: u(d)("download", 16)
            }, null, 8, Re),
            e[19] || (e[19] = p(" Export CSV ", -1))
          ], 8, Ke),
          t("button", {
            type: "button",
            class: "em-btn em-btn-primary",
            disabled: !s.$canCreate("admin"),
            title: s.$canCreate("admin") ? "" : "Read-only access",
            onClick: Z
          }, [
            t("span", {
              innerHTML: u(d)("plus", 16)
            }, null, 8, Fe),
            e[20] || (e[20] = p(" New Worker ", -1))
          ], 8, We)
        ])
      ]),
      t("div", Pe, [
        t("div", Ve, [
          t("table", ze, [
            t("thead", null, [
              t("tr", null, [
                t("th", {
                  class: "sortable",
                  onClick: e[1] || (e[1] = (l) => h("id_no"))
                }, [
                  e[21] || (e[21] = p("ID No. ", -1)),
                  t("span", {
                    class: "em-sort",
                    innerHTML: L("id_no")
                  }, null, 8, Be)
                ]),
                t("th", {
                  class: "sortable",
                  onClick: e[2] || (e[2] = (l) => h("worker_name"))
                }, [
                  e[22] || (e[22] = p("Name ", -1)),
                  t("span", {
                    class: "em-sort",
                    innerHTML: L("worker_name")
                  }, null, 8, Oe)
                ]),
                t("th", {
                  class: "sortable",
                  onClick: e[3] || (e[3] = (l) => h("project_label"))
                }, [
                  e[23] || (e[23] = p("Project ", -1)),
                  t("span", {
                    class: "em-sort",
                    innerHTML: L("project_label")
                  }, null, 8, qe)
                ]),
                t("th", {
                  class: "sortable",
                  onClick: e[4] || (e[4] = (l) => h("skill"))
                }, [
                  e[24] || (e[24] = p("SK / USK ", -1)),
                  t("span", {
                    class: "em-sort",
                    innerHTML: L("skill")
                  }, null, 8, Ge)
                ]),
                t("th", {
                  class: "sortable",
                  onClick: e[5] || (e[5] = (l) => h("rate"))
                }, [
                  e[25] || (e[25] = p("Rate/Day (KES) ", -1)),
                  t("span", {
                    class: "em-sort",
                    innerHTML: L("rate")
                  }, null, 8, Je)
                ]),
                t("th", {
                  class: "sortable",
                  onClick: e[6] || (e[6] = (l) => h("status"))
                }, [
                  e[26] || (e[26] = p("Status ", -1)),
                  t("span", {
                    class: "em-sort",
                    innerHTML: L("status")
                  }, null, 8, Qe)
                ]),
                e[27] || (e[27] = t("th", { class: "em-th-actions" }, "Actions", -1))
              ])
            ]),
            t("tbody", null, [
              M.value ? (m(), r(C, { key: 0 }, P(5, (l) => t("tr", {
                key: l,
                class: "em-skel"
              }, [...e[28] || (e[28] = [
                t("td", { colspan: "7" }, [
                  t("div", { class: "shimmer" })
                ], -1)
              ])])), 64)) : I.value.length ? (m(!0), r(C, { key: 2 }, P(ce.value, (l) => (m(), r("tr", {
                key: l.name,
                class: "em-row"
              }, [
                t("td", {
                  onClick: (n) => w(l),
                  "data-label": "ID No."
                }, [
                  t("span", st, v(l.id_no || "—"), 1)
                ], 8, tt),
                t("td", {
                  onClick: (n) => w(l),
                  "data-label": "Name",
                  class: "em-name"
                }, v(l.worker_name), 9, lt),
                t("td", {
                  onClick: (n) => w(l),
                  "data-label": "Project"
                }, v(l.project_label || "—"), 9, nt),
                t("td", {
                  onClick: (n) => w(l),
                  "data-label": "SK / USK"
                }, v(j(l.skill) || "—"), 9, at),
                t("td", {
                  onClick: (n) => w(l),
                  "data-label": "Rate/Day (KES)"
                }, v(ie(l.rate)), 9, ot),
                t("td", {
                  onClick: (n) => w(l),
                  "data-label": "Status"
                }, [
                  t("span", {
                    class: b(["em-status", l.status === "Inactive" ? "is-inactive" : "is-active"])
                  }, v(l.status || "Active"), 3)
                ], 8, it),
                t("td", {
                  class: "em-td-actions",
                  onClick: e[7] || (e[7] = V(() => {
                  }, ["stop"]))
                }, [
                  t("button", {
                    type: "button",
                    class: "em-act",
                    onClick: (n) => w(l),
                    disabled: !s.$canEdit("admin"),
                    title: "Edit",
                    "aria-label": "Edit worker"
                  }, [
                    t("span", {
                      innerHTML: u(d)("edit", 16)
                    }, null, 8, ut)
                  ], 8, rt),
                  t("button", {
                    type: "button",
                    class: "em-act em-act-del",
                    onClick: (n) => pe(l),
                    disabled: !s.$canDelete("admin"),
                    title: s.$canDelete("admin") ? "Delete" : "Not permitted",
                    "aria-label": "Delete worker"
                  }, [
                    t("span", {
                      innerHTML: u(d)("trash", 16)
                    }, null, 8, ct)
                  ], 8, dt)
                ])
              ]))), 128)) : (m(), r("tr", Xe, [
                t("td", Ye, [
                  $.value || g.value !== "all" ? (m(), r(C, { key: 0 }, [
                    e[29] || (e[29] = t("p", { class: "em-empty-title" }, "No workers match your filters", -1)),
                    e[30] || (e[30] = t("p", { class: "em-empty-sub" }, "Try a different search or switch the status filter.", -1))
                  ], 64)) : (m(), r(C, { key: 1 }, [
                    e[32] || (e[32] = t("p", { class: "em-empty-title" }, "No workers yet", -1)),
                    e[33] || (e[33] = t("p", { class: "em-empty-sub" }, "Add your first worker to get started.", -1)),
                    t("button", {
                      type: "button",
                      class: "em-btn em-btn-primary",
                      disabled: !s.$canCreate("admin"),
                      onClick: Z
                    }, [
                      t("span", {
                        innerHTML: u(d)("plus", 16)
                      }, null, 8, et),
                      e[31] || (e[31] = p(" New Worker ", -1))
                    ], 8, Ze)
                  ], 64))
                ])
              ]))
            ])
          ])
        ]),
        !M.value && I.value.length ? (m(), r("div", mt, [
          ge(Me, {
            page: z.value,
            "onUpdate:page": e[8] || (e[8] = (l) => z.value = l),
            "page-size": N.value,
            "onUpdate:pageSize": e[9] || (e[9] = (l) => N.value = l),
            "total-items": I.value.length
          }, null, 8, ["page", "page-size", "total-items"])
        ])) : T("", !0)
      ]),
      S.value ? (m(), r("div", {
        key: 0,
        class: "em-overlay",
        onClick: V(q, ["self"])
      }, [
        t("div", vt, [
          t("div", pt, [
            t("span", {
              class: "em-head-ico",
              innerHTML: u(d)("user", 22)
            }, null, 8, kt),
            t("div", bt, [
              t("h3", ft, v(_.value ? "Edit Worker" : "New Worker"), 1),
              t("p", yt, v(_.value ? "Update the worker details" : "Add a new worker for the weekly wages sheet"), 1)
            ]),
            t("button", {
              type: "button",
              class: "em-close",
              onClick: q,
              "aria-label": "Close"
            }, [
              t("span", {
                innerHTML: u(d)("x", 20)
              }, null, 8, _t)
            ])
          ]),
          t("form", {
            class: "em-body",
            onSubmit: V(ve, ["prevent"])
          }, [
            t("div", wt, [
              e[34] || (e[34] = t("label", { for: "wk-f-project" }, [
                p("Project "),
                t("span", { class: "em-req" }, "*")
              ], -1)),
              t("div", {
                class: b(["em-field em-field-select", { open: a.value === "project" }])
              }, [
                t("span", {
                  class: "em-field-ico",
                  innerHTML: u(d)("folder", 16)
                }, null, 8, gt),
                t("button", {
                  id: "wk-f-project",
                  type: "button",
                  class: b(["em-trigger", { "is-placeholder": !o.value.project }]),
                  "aria-haspopup": "listbox",
                  "aria-expanded": a.value === "project",
                  onClick: e[10] || (e[10] = (l) => W("project", l)),
                  onKeydown: e[11] || (e[11] = (l) => J("project", l))
                }, v(G("project")), 43, ht)
              ], 2),
              e[35] || (e[35] = t("div", { class: "em-hint" }, "Required. The worker is listed on the weekly wages sheet of this project.", -1))
            ]),
            t("div", Lt, [
              e[36] || (e[36] = t("label", { for: "wk-f-name" }, [
                p("Worker Name "),
                t("span", { class: "em-req" }, "*")
              ], -1)),
              t("div", Ct, [
                t("span", {
                  class: "em-field-ico",
                  innerHTML: u(d)("user", 16)
                }, null, 8, Tt),
                Q(t("input", {
                  id: "wk-f-name",
                  "onUpdate:modelValue": e[12] || (e[12] = (l) => o.value.worker_name = l),
                  required: "",
                  maxlength: "140",
                  placeholder: "Full name"
                }, null, 512), [
                  [X, o.value.worker_name]
                ])
              ])
            ]),
            t("div", Mt, [
              e[37] || (e[37] = t("label", { for: "wk-f-idno" }, "ID No.", -1)),
              t("div", St, [
                t("span", {
                  class: "em-field-ico",
                  innerHTML: u(d)("user", 16)
                }, null, 8, Ht),
                Q(t("input", {
                  id: "wk-f-idno",
                  "onUpdate:modelValue": e[13] || (e[13] = (l) => o.value.id_no = l),
                  maxlength: "140",
                  placeholder: "ID number"
                }, null, 512), [
                  [X, o.value.id_no]
                ])
              ]),
              e[38] || (e[38] = t("div", { class: "em-hint" }, "Optional. If given, it can belong to one worker only.", -1))
            ]),
            t("div", jt, [
              e[39] || (e[39] = t("label", { for: "wk-f-skill" }, "SK / USK", -1)),
              t("div", {
                class: b(["em-field em-field-select", { open: a.value === "skill" }])
              }, [
                t("span", {
                  class: "em-field-ico",
                  innerHTML: u(d)("user", 16)
                }, null, 8, Dt),
                t("button", {
                  id: "wk-f-skill",
                  type: "button",
                  class: "em-trigger",
                  "aria-haspopup": "listbox",
                  "aria-expanded": a.value === "skill",
                  onClick: e[14] || (e[14] = (l) => W("skill", l)),
                  onKeydown: e[15] || (e[15] = (l) => J("skill", l))
                }, v(G("skill")), 41, xt)
              ], 2)
            ]),
            t("div", $t, [
              e[40] || (e[40] = t("label", { for: "wk-f-rate" }, [
                p("Rate/Day (KES) "),
                t("span", { class: "em-req" }, "*")
              ], -1)),
              t("div", Nt, [
                t("span", {
                  class: "em-field-ico",
                  innerHTML: u(d)("user", 16)
                }, null, 8, Ut),
                t("input", {
                  id: "wk-f-rate",
                  value: o.value.rate,
                  type: "text",
                  inputmode: "decimal",
                  autocomplete: "off",
                  maxlength: "10",
                  placeholder: "0",
                  onInput: me
                }, null, 40, At)
              ]),
              e[41] || (e[41] = t("div", { class: "em-hint" }, "Numbers only. This is the starting Rate/Day on the Weekly Wages sheet.", -1))
            ]),
            t("div", Et, [
              e[42] || (e[42] = t("label", { for: "wk-f-status" }, "Status", -1)),
              t("div", {
                class: b(["em-field em-field-select", { open: a.value === "status" }])
              }, [
                t("span", {
                  class: b(["em-dot", o.value.status === "Inactive" ? "is-inactive" : "is-active"])
                }, null, 2),
                t("button", {
                  id: "wk-f-status",
                  type: "button",
                  class: "em-trigger",
                  "aria-haspopup": "listbox",
                  "aria-expanded": a.value === "status",
                  onClick: e[16] || (e[16] = (l) => W("status", l)),
                  onKeydown: e[17] || (e[17] = (l) => J("status", l))
                }, v(G("status")), 41, It)
              ], 2)
            ]),
            t("div", Kt, [
              t("button", {
                type: "button",
                class: "em-btn em-btn-ghost",
                onClick: q
              }, "Cancel"),
              t("button", {
                type: "submit",
                class: "em-btn em-btn-primary",
                disabled: E.value || !(_.value ? s.$canEdit("admin") : s.$canCreate("admin"))
              }, [
                t("span", {
                  innerHTML: u(d)("save", 16)
                }, null, 8, Wt),
                p(" " + v(E.value ? "Saving…" : "Save"), 1)
              ], 8, Rt)
            ])
          ], 32)
        ]),
        a.value ? (m(), r("ul", {
          key: 0,
          class: "em-dd",
          style: he(ee.value),
          role: "listbox",
          onMousedown: e[18] || (e[18] = V(() => {
          }, ["prevent"]))
        }, [
          (m(!0), r(C, null, P(R.value, (l, n) => (m(), r("li", {
            key: l.value,
            role: "option",
            class: b(["em-dd-opt", { selected: String(l.value) === String(o.value[a.value] ?? ""), active: n === f.value }]),
            "aria-selected": String(l.value) === String(o.value[a.value] ?? ""),
            onMouseenter: (i) => f.value = n,
            onClick: (i) => te(l)
          }, [
            l.dot ? (m(), r("span", {
              key: 0,
              class: b(["em-dot", l.dot])
            }, null, 2)) : T("", !0),
            t("span", Pt, v(l.label), 1),
            String(l.value) === String(o.value[a.value] ?? "") ? (m(), r("span", {
              key: 1,
              class: "em-dd-check",
              innerHTML: u(d)("check", 16)
            }, null, 8, Vt)) : T("", !0)
          ], 42, Ft))), 128))
        ], 36)) : T("", !0)
      ])) : T("", !0)
    ]));
  }
}, Jt = /* @__PURE__ */ fe(zt, [["__scopeId", "data-v-30385251"]]);
export {
  Jt as default
};
