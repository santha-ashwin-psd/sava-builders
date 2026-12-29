import { _ as ie, y as de, o as re, c as l, a, w as _, B as ce, u as w, n as M, v as L, F as d, r as y, i as N, d as g, t as o, b as m, e as pe, f as ve, l as z, h as i, K, g as S, k as n, q as me, S as ye } from "./main-LIsCNLxg.js";
import { u as ke } from "./useProjectOptions-Cu7wknAe.js";
const _e = { class: "list-page ea-page" }, ge = { class: "ea-card" }, be = { class: "ea-grid" }, fe = { class: "ea-field" }, he = ["max"], Ce = { class: "ea-field" }, Ae = { class: "ea-sel" }, we = ["value"], Me = { class: "ea-field" }, Se = ["value"], Te = { class: "ea-field" }, De = ["value"], Ee = { class: "ea-field" }, Le = ["value"], xe = { class: "ea-actions" }, $e = ["disabled"], je = ["innerHTML"], Pe = ["disabled", "title"], Ue = ["innerHTML"], Ve = {
  key: 0,
  class: "ea-note"
}, He = {
  key: 0,
  class: "ea-card"
}, Be = { class: "ea-bar" }, Oe = { class: "ea-muted" }, Fe = ["disabled"], Ne = ["disabled"], Ie = {
  key: 0,
  class: "ea-empty"
}, qe = {
  key: 1,
  class: "ea-picks"
}, Ge = ["value", "disabled"], Ye = { class: "ea-av" }, ze = { class: "ea-pick-main" }, Ke = { class: "ea-pick-name" }, Re = { class: "ea-pick-id" }, Je = {
  key: 0,
  class: "ea-desig"
}, Qe = { class: "ea-card ea-table-card" }, We = { class: "ea-bar" }, Xe = { class: "ea-muted" }, Ze = { class: "ea-scroll" }, ea = { class: "ea-tbl" }, aa = { key: 0 }, ta = { key: 1 }, sa = {
  colspan: "4",
  class: "ea-empty ea-empty-big"
}, la = ["innerHTML"], na = ["value", "onChange"], oa = ["value"], ua = { class: "ea-muted" }, x = "psd_books.api.employee_attendance.", ia = "Employee Attendance", da = {
  __name: "EmployeeAttendance",
  setup(ra) {
    const I = ["Present", "Absent", "Half Day", "On Leave"], { toast: p } = de(), { isAdmin: R, flags: J } = ye(), { projects: Q, fetchProjects: W } = ke();
    function X() {
      const s = /* @__PURE__ */ new Date(), e = (t) => String(t).padStart(2, "0");
      return `${s.getFullYear()}-${e(s.getMonth() + 1)}-${e(s.getDate())}`;
    }
    const q = X(), v = i(q), b = i("Present"), T = i(""), $ = i(""), j = i(""), P = i([]), U = i([]), r = i([]), u = i([]), f = i([]), h = i(!1), V = i(!1), H = i(!1), B = i(!1), G = S(() => {
      var s;
      return ((s = J.value.doc_access) == null ? void 0 : s[ia]) || {};
    }), k = S(() => R.value || !!G.value.create), Y = S(() => ["Books Admin", ...G.value.write_roles || []].join(", ")), Z = S(() => k.value ? u.value.length ? "" : "Tick at least one employee" : `Only ${Y.value} can mark attendance`), D = S(() => r.value.filter((s) => !s.marked).length);
    function ee(s) {
      const e = String(s || "").trim().split(/\s+/).filter(Boolean);
      return ((e[0] || "")[0] || "").toUpperCase() + ((e[1] || "")[0] || "").toUpperCase();
    }
    function E(s) {
      return { Present: "is-present", Absent: "is-absent", "Half Day": "is-half", "On Leave": "is-leave" }[s] || "";
    }
    async function ae() {
      try {
        const s = await pe(), e = await ve("Employee", {
          fields: ["department", "designation"],
          filters: s ? [["company", "=", s]] : [],
          limit: 1e3
        }) || [], t = (A) => [...new Set(e.map((c) => c[A]).filter(Boolean))].sort((c, ue) => c.localeCompare(ue));
        P.value = t("department"), U.value = t("designation");
      } catch {
        P.value = [], U.value = [];
      }
    }
    function te() {
      return { date: v.value, project: T.value, department: $.value, designation: j.value };
    }
    async function O() {
      if (!v.value) {
        p.error("Select the date");
        return;
      }
      V.value = !0;
      try {
        r.value = await z(x + "get_employees", te()) || [], u.value = [], h.value = !0, await C();
      } catch (s) {
        p.error("Could not load employees: " + s.message);
      } finally {
        V.value = !1;
      }
    }
    async function C() {
      B.value = !0;
      try {
        f.value = await z(x + "marked_list", { date: v.value, project: T.value }) || [];
      } catch (s) {
        f.value = [], p.error("Could not load marked attendance: " + s.message);
      } finally {
        B.value = !1;
      }
    }
    function se() {
      h.value = !1, r.value = [], u.value = [], v.value && C();
    }
    function F() {
      h.value = !1, r.value = [], u.value = [], C();
    }
    function le() {
      u.value = r.value.filter((s) => !s.marked).map((s) => s.name);
    }
    async function ne() {
      if (u.value.length) {
        H.value = !0;
        try {
          const s = await K(
            x + "mark_attendance",
            { date: v.value, status: b.value, employees: u.value },
            { module: "admin", action: "write" }
          );
          s != null && s.created && p.success(`${s.created} marked ${b.value}`);
          for (const e of (s == null ? void 0 : s.skipped) || []) p.error(`${e.employee}: ${e.reason}`);
          await O();
        } catch (s) {
          p.error("Could not mark attendance: " + s.message);
        } finally {
          H.value = !1;
        }
      }
    }
    async function oe(s, e) {
      if (e !== s.status) {
        try {
          await K(x + "update_status", { name: s.name, status: e }, { module: "admin", action: "write" }), p.success(`${s.employee_name}: ${e}`);
        } catch (t) {
          p.error("Could not change status: " + t.message);
        }
        h.value ? await O() : await C();
      }
    }
    return re(async () => {
      W(""), ae(), C();
    }), (s, e) => (n(), l("div", _e, [
      a("div", ge, [
        a("div", be, [
          a("label", fe, [
            e[7] || (e[7] = a("span", { class: "ea-lbl" }, "Date", -1)),
            _(a("input", {
              type: "date",
              "onUpdate:modelValue": e[0] || (e[0] = (t) => v.value = t),
              max: w(q),
              class: "ea-input",
              onChange: se
            }, null, 40, he), [
              [ce, v.value]
            ])
          ]),
          a("label", Ce, [
            e[8] || (e[8] = a("span", { class: "ea-lbl" }, "Status", -1)),
            a("span", Ae, [
              a("span", {
                class: M(["ea-dot", E(b.value)])
              }, null, 2),
              _(a("select", {
                "onUpdate:modelValue": e[1] || (e[1] = (t) => b.value = t),
                class: "ea-input ea-input-dot"
              }, [
                (n(), l(d, null, y(I, (t) => a("option", {
                  key: t,
                  value: t
                }, o(t), 9, we)), 64))
              ], 512), [
                [L, b.value]
              ])
            ])
          ]),
          a("label", Me, [
            e[10] || (e[10] = a("span", { class: "ea-lbl" }, "Project", -1)),
            _(a("select", {
              "onUpdate:modelValue": e[2] || (e[2] = (t) => T.value = t),
              class: "ea-input",
              onChange: F
            }, [
              e[9] || (e[9] = a("option", { value: "" }, "All projects", -1)),
              (n(!0), l(d, null, y(w(Q), (t) => (n(), l("option", {
                key: t.value,
                value: t.value
              }, o(t.label), 9, Se))), 128))
            ], 544), [
              [L, T.value]
            ])
          ]),
          a("label", Te, [
            e[12] || (e[12] = a("span", { class: "ea-lbl" }, "Department", -1)),
            _(a("select", {
              "onUpdate:modelValue": e[3] || (e[3] = (t) => $.value = t),
              class: "ea-input",
              onChange: F
            }, [
              e[11] || (e[11] = a("option", { value: "" }, "All departments", -1)),
              (n(!0), l(d, null, y(P.value, (t) => (n(), l("option", {
                key: t,
                value: t
              }, o(t), 9, De))), 128))
            ], 544), [
              [L, $.value]
            ])
          ]),
          a("label", Ee, [
            e[14] || (e[14] = a("span", { class: "ea-lbl" }, "Designation", -1)),
            _(a("select", {
              "onUpdate:modelValue": e[4] || (e[4] = (t) => j.value = t),
              class: "ea-input",
              onChange: F
            }, [
              e[13] || (e[13] = a("option", { value: "" }, "All designations", -1)),
              (n(!0), l(d, null, y(U.value, (t) => (n(), l("option", {
                key: t,
                value: t
              }, o(t), 9, Le))), 128))
            ], 544), [
              [L, j.value]
            ])
          ])
        ]),
        a("div", xe, [
          a("button", {
            type: "button",
            class: "ea-btn ea-btn-ghost",
            disabled: V.value,
            onClick: O
          }, [
            a("span", {
              innerHTML: w(N)("refresh", 16)
            }, null, 8, je),
            e[15] || (e[15] = g(" Get Employees ", -1))
          ], 8, $e),
          a("button", {
            type: "button",
            class: "ea-btn ea-btn-primary",
            disabled: !k.value || !u.value.length || H.value,
            title: Z.value,
            onClick: ne
          }, [
            a("span", {
              innerHTML: w(N)("check", 16)
            }, null, 8, Ue),
            e[16] || (e[16] = g(" Mark Attendance", -1)),
            u.value.length ? (n(), l(d, { key: 0 }, [
              g(" (" + o(u.value.length) + ")", 1)
            ], 64)) : m("", !0)
          ], 8, Pe)
        ]),
        k.value ? m("", !0) : (n(), l("p", Ve, " Read-only. Marking attendance is limited to " + o(Y.value) + ". ", 1))
      ]),
      h.value ? (n(), l("div", He, [
        a("div", Be, [
          e[17] || (e[17] = a("strong", { class: "ea-h" }, "Employees", -1)),
          a("span", Oe, [
            g(o(D.value) + " to mark", 1),
            u.value.length ? (n(), l(d, { key: 0 }, [
              g(" · " + o(u.value.length) + " selected", 1)
            ], 64)) : m("", !0),
            r.value.length - D.value ? (n(), l(d, { key: 1 }, [
              g(" · " + o(r.value.length - D.value) + " already marked", 1)
            ], 64)) : m("", !0)
          ]),
          e[18] || (e[18] = a("span", { class: "ea-spacer" }, null, -1)),
          a("button", {
            type: "button",
            class: "ea-btn ea-btn-sm",
            disabled: !k.value || !D.value,
            onClick: le
          }, "Select All", 8, Fe),
          a("button", {
            type: "button",
            class: "ea-btn ea-btn-sm",
            disabled: !u.value.length,
            onClick: e[5] || (e[5] = (t) => u.value = [])
          }, "Unselect All", 8, Ne)
        ]),
        r.value.length ? (n(), l("div", qe, [
          (n(!0), l(d, null, y(r.value, (t) => (n(), l("label", {
            key: t.name,
            class: M(["ea-pick", { done: t.marked, on: u.value.includes(t.name) }])
          }, [
            _(a("input", {
              type: "checkbox",
              value: t.name,
              "onUpdate:modelValue": e[6] || (e[6] = (A) => u.value = A),
              disabled: !k.value || !!t.marked
            }, null, 8, Ge), [
              [me, u.value]
            ]),
            a("span", Ye, o(ee(t.employee_name)), 1),
            a("span", ze, [
              a("span", Ke, o(t.employee_name), 1),
              a("span", Re, "ID: " + o(t.id_no || t.name), 1)
            ]),
            t.designation ? (n(), l("span", Je, o(t.designation), 1)) : m("", !0),
            t.marked ? (n(), l("span", {
              key: 1,
              class: M(["ea-badge", E(t.marked.status)])
            }, o(t.marked.status), 3)) : m("", !0)
          ], 2))), 128))
        ])) : (n(), l("p", Ie, "No Active employees match these filters."))
      ])) : m("", !0),
      a("div", Qe, [
        a("div", We, [
          e[19] || (e[19] = a("strong", { class: "ea-h" }, "Marked Attendance", -1)),
          a("span", Xe, o(v.value) + " · " + o(f.value.length) + " marked", 1)
        ]),
        a("div", Ze, [
          a("table", ea, [
            e[23] || (e[23] = a("thead", null, [
              a("tr", null, [
                a("th", { style: { width: "56px" } }, "#"),
                a("th", null, "Employee"),
                a("th", null, "Status"),
                a("th", null, "Marked by")
              ])
            ], -1)),
            a("tbody", null, [
              B.value ? (n(), l("tr", aa, [...e[20] || (e[20] = [
                a("td", {
                  colspan: "4",
                  class: "ea-empty"
                }, "Loading…", -1)
              ])])) : f.value.length ? m("", !0) : (n(), l("tr", ta, [
                a("td", sa, [
                  a("span", {
                    class: "ea-empty-ico",
                    innerHTML: w(N)("calendar", 30)
                  }, null, 8, la),
                  e[21] || (e[21] = a("p", { class: "ea-empty-title" }, "No marked attendance yet", -1)),
                  e[22] || (e[22] = a("p", { class: "ea-empty-sub" }, "Select employees above and click 'Mark Attendance' to record attendance for this date.", -1))
                ])
              ])),
              (n(!0), l(d, null, y(f.value, (t, A) => (n(), l("tr", {
                key: t.name
              }, [
                a("td", null, o(A + 1), 1),
                a("td", null, o(t.employee) + " : " + o(t.employee_name), 1),
                a("td", null, [
                  k.value ? (n(), l("select", {
                    key: 0,
                    class: M(["ea-input ea-input-sm", E(t.status)]),
                    value: t.status,
                    onChange: (c) => oe(t, c.target.value)
                  }, [
                    (n(), l(d, null, y(I, (c) => a("option", {
                      key: c,
                      value: c
                    }, o(c), 9, oa)), 64))
                  ], 42, na)) : (n(), l("span", {
                    key: 1,
                    class: M(["ea-badge", E(t.status)])
                  }, o(t.status), 3))
                ]),
                a("td", ua, o(t.marked_by || "—"), 1)
              ]))), 128))
            ])
          ])
        ])
      ])
    ]));
  }
}, va = /* @__PURE__ */ ie(da, [["__scopeId", "data-v-3b61e91b"]]);
export {
  va as default
};
