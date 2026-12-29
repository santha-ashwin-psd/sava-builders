import { _ as Y, y as J, o as K, c as n, a as s, w as f, B as P, v as T, F as v, r as y, u as g, i as A, d as S, X as Q, b as O, e as Z, f as tt, l as et, h as r, g as U, k as l, t as i, n as H } from "./main-LIsCNLxg.js";
import { u as st } from "./useProjectOptions-Cu7wknAe.js";
import { d as at } from "./xlsxExport-CNQ1YBv7.js";
const nt = { class: "list-page ma-page" }, lt = { class: "ma-card" }, ot = { class: "ma-grid" }, it = { class: "ma-field" }, dt = { class: "ma-field" }, rt = ["value"], ut = { class: "ma-field" }, mt = ["value"], ct = { class: "ma-field" }, pt = ["value"], vt = { class: "ma-field ma-search" }, yt = { class: "ma-actions" }, bt = ["disabled"], _t = ["innerHTML"], ft = ["disabled"], ht = ["innerHTML"], gt = ["disabled"], wt = ["innerHTML"], kt = { class: "ma-card ma-table-card" }, Lt = { class: "ma-scroll" }, Dt = { class: "ma-tbl" }, Ct = { class: "ma-dow" }, xt = { key: 0 }, Mt = ["colspan"], Tt = { key: 1 }, At = ["colspan"], St = { class: "ma-sticky ma-c1" }, Ht = ["title"], jt = ["title"], Vt = { class: "ma-tot" }, Et = { class: "ma-tot" }, Pt = { class: "ma-tot" }, Ot = { class: "ma-tot" }, Ut = { class: "ma-tot ma-tot-wide" }, Nt = "psd_books.api.employee_attendance.", Bt = {
  __name: "MonthlyAttendance",
  setup(Rt) {
    const N = { Present: "P", Absent: "A", "Half Day": "H", "On Leave": "L" }, B = { Present: "is-present", Absent: "is-absent", "Half Day": "is-half", "On Leave": "is-leave" }, R = ["S", "M", "T", "W", "T", "F", "S"], { toast: F } = J(), { projects: I, fetchProjects: $ } = st(), j = /* @__PURE__ */ new Date(), w = `${j.getFullYear()}-${String(j.getMonth() + 1).padStart(2, "0")}`, u = r(w), k = r(""), L = r(""), D = r(""), C = r(""), x = r([]), M = r([]), b = r({ days: 0, rows: [] }), h = r(!1), V = (a) => N[a] || "", W = (a) => B[a] || "", m = U(() => {
      const [a, t] = (u.value || w).split("-").map(Number), e = b.value.days || new Date(a, t, 0).getDate();
      return Array.from({ length: e }, (o, d) => {
        const p = new Date(a, t - 1, d + 1).getDay();
        return { n: d + 1, dow: R[p], sun: p === 0 };
      });
    }), _ = U(() => {
      const a = C.value.trim().toLowerCase();
      return a ? b.value.rows.filter((t) => (t.employee_name || "").toLowerCase().includes(a) || (t.id_no || "").toLowerCase().includes(a) || (t.employee || "").toLowerCase().includes(a)) : b.value.rows;
    });
    async function c() {
      if (u.value) {
        h.value = !0;
        try {
          b.value = await et(Nt + "monthly_sheet", {
            month: u.value,
            project: k.value,
            department: L.value,
            designation: D.value
          }) || { days: 0, rows: [] };
        } catch (a) {
          b.value = { days: 0, rows: [] }, F.error("Could not load the monthly sheet: " + a.message);
        } finally {
          h.value = !1;
        }
      }
    }
    async function X() {
      try {
        const a = await Z(), t = await tt("Employee", {
          fields: ["department", "designation"],
          filters: a ? [["company", "=", a]] : [],
          limit: 1e3
        }) || [], e = (o) => [...new Set(t.map((d) => d[o]).filter(Boolean))].sort((d, p) => d.localeCompare(p));
        x.value = e("department"), M.value = e("designation");
      } catch {
        x.value = [], M.value = [];
      }
    }
    function E() {
      const a = ["ID", "Name", "Designation", ...m.value.map((e) => e.n), "Present", "Absent", "Half Day", "On Leave", "Days Worked"], t = _.value.map((e) => [
        e.id_no || e.employee,
        e.employee_name,
        e.designation || "",
        ...m.value.map((o) => V(e.marks[o.n])),
        e.present,
        e.absent,
        e.half,
        e.leave,
        e.days_worked
      ]);
      return { header: a, rows: t };
    }
    function q() {
      const { header: a, rows: t } = E(), e = [a, ...t].map((p) => p.map((G) => `"${String(G ?? "").replace(/"/g, '""')}"`).join(",")).join(`
`), o = URL.createObjectURL(new Blob([e], { type: "text/csv;charset=utf-8;" })), d = document.createElement("a");
      d.href = o, d.download = `attendance_${u.value}.csv`, d.click(), URL.revokeObjectURL(o);
    }
    function z() {
      const { header: a, rows: t } = E();
      at(`attendance_${u.value}.xlsx`, a.map(String), t);
    }
    return K(() => {
      $(""), X(), c();
    }), (a, t) => (l(), n("div", nt, [
      s("div", lt, [
        s("div", ot, [
          s("label", it, [
            t[5] || (t[5] = s("span", { class: "ma-lbl" }, "Month", -1)),
            f(s("input", {
              type: "month",
              "onUpdate:modelValue": t[0] || (t[0] = (e) => u.value = e),
              max: w,
              class: "ma-input",
              onChange: c
            }, null, 544), [
              [P, u.value]
            ])
          ]),
          s("label", dt, [
            t[7] || (t[7] = s("span", { class: "ma-lbl" }, "Project", -1)),
            f(s("select", {
              "onUpdate:modelValue": t[1] || (t[1] = (e) => k.value = e),
              class: "ma-input",
              onChange: c
            }, [
              t[6] || (t[6] = s("option", { value: "" }, "All projects", -1)),
              (l(!0), n(v, null, y(g(I), (e) => (l(), n("option", {
                key: e.value,
                value: e.value
              }, i(e.label), 9, rt))), 128))
            ], 544), [
              [T, k.value]
            ])
          ]),
          s("label", ut, [
            t[9] || (t[9] = s("span", { class: "ma-lbl" }, "Department", -1)),
            f(s("select", {
              "onUpdate:modelValue": t[2] || (t[2] = (e) => L.value = e),
              class: "ma-input",
              onChange: c
            }, [
              t[8] || (t[8] = s("option", { value: "" }, "All departments", -1)),
              (l(!0), n(v, null, y(x.value, (e) => (l(), n("option", {
                key: e,
                value: e
              }, i(e), 9, mt))), 128))
            ], 544), [
              [T, L.value]
            ])
          ]),
          s("label", ct, [
            t[11] || (t[11] = s("span", { class: "ma-lbl" }, "Designation", -1)),
            f(s("select", {
              "onUpdate:modelValue": t[3] || (t[3] = (e) => D.value = e),
              class: "ma-input",
              onChange: c
            }, [
              t[10] || (t[10] = s("option", { value: "" }, "All designations", -1)),
              (l(!0), n(v, null, y(M.value, (e) => (l(), n("option", {
                key: e,
                value: e
              }, i(e), 9, pt))), 128))
            ], 544), [
              [T, D.value]
            ])
          ]),
          s("label", vt, [
            t[12] || (t[12] = s("span", { class: "ma-lbl" }, "Search", -1)),
            f(s("input", {
              "onUpdate:modelValue": t[4] || (t[4] = (e) => C.value = e),
              class: "ma-input",
              placeholder: "Name or ID"
            }, null, 512), [
              [P, C.value]
            ])
          ])
        ]),
        s("div", yt, [
          s("button", {
            type: "button",
            class: "ma-btn",
            disabled: h.value,
            onClick: c
          }, [
            s("span", {
              innerHTML: g(A)("refresh", 16)
            }, null, 8, _t),
            t[13] || (t[13] = S(" Refresh ", -1))
          ], 8, bt),
          s("button", {
            type: "button",
            class: "ma-btn",
            disabled: !_.value.length,
            onClick: q
          }, [
            s("span", {
              innerHTML: g(A)("download", 16)
            }, null, 8, ht),
            t[14] || (t[14] = S(" Export CSV ", -1))
          ], 8, ft),
          s("button", {
            type: "button",
            class: "ma-btn",
            disabled: !_.value.length,
            onClick: z
          }, [
            s("span", {
              innerHTML: g(A)("download", 16)
            }, null, 8, wt),
            t[15] || (t[15] = S(" Export Excel ", -1))
          ], 8, gt),
          t[16] || (t[16] = Q('<span class="ma-legend" data-v-4074153b><span class="ma-cell is-present" data-v-4074153b>P</span> Present <span class="ma-cell is-absent" data-v-4074153b>A</span> Absent <span class="ma-cell is-half" data-v-4074153b>H</span> Half Day <span class="ma-cell is-leave" data-v-4074153b>L</span> On Leave </span>', 1))
        ])
      ]),
      s("div", kt, [
        s("div", Lt, [
          s("table", Dt, [
            s("thead", null, [
              s("tr", null, [
                t[17] || (t[17] = s("th", { class: "ma-sticky ma-c1" }, "ID", -1)),
                t[18] || (t[18] = s("th", { class: "ma-sticky ma-c2" }, "Employee", -1)),
                (l(!0), n(v, null, y(m.value, (e) => (l(), n("th", {
                  key: e.n,
                  class: H(["ma-day", { sun: e.sun }])
                }, [
                  s("div", null, i(e.n), 1),
                  s("div", Ct, i(e.dow), 1)
                ], 2))), 128)),
                t[19] || (t[19] = s("th", { class: "ma-tot" }, "P", -1)),
                t[20] || (t[20] = s("th", { class: "ma-tot" }, "A", -1)),
                t[21] || (t[21] = s("th", { class: "ma-tot" }, "H", -1)),
                t[22] || (t[22] = s("th", { class: "ma-tot" }, "L", -1)),
                t[23] || (t[23] = s("th", { class: "ma-tot ma-tot-wide" }, "Days", -1))
              ])
            ]),
            s("tbody", null, [
              h.value ? (l(), n("tr", xt, [
                s("td", {
                  colspan: m.value.length + 7,
                  class: "ma-empty"
                }, "Loading…", 8, Mt)
              ])) : _.value.length ? O("", !0) : (l(), n("tr", Tt, [
                s("td", {
                  colspan: m.value.length + 7,
                  class: "ma-empty"
                }, "No employees for this month and filters.", 8, At)
              ])),
              (l(!0), n(v, null, y(_.value, (e) => (l(), n("tr", {
                key: e.employee
              }, [
                s("td", St, i(e.id_no || e.employee), 1),
                s("td", {
                  class: "ma-sticky ma-c2",
                  title: e.designation || ""
                }, i(e.employee_name), 9, Ht),
                (l(!0), n(v, null, y(m.value, (o) => (l(), n("td", {
                  key: o.n,
                  class: H(["ma-day-cell", { sun: o.sun }])
                }, [
                  e.marks[o.n] ? (l(), n("span", {
                    key: 0,
                    class: H(["ma-cell", W(e.marks[o.n])]),
                    title: e.marks[o.n]
                  }, i(V(e.marks[o.n])), 11, jt)) : O("", !0)
                ], 2))), 128)),
                s("td", Vt, i(e.present), 1),
                s("td", Et, i(e.absent), 1),
                s("td", Pt, i(e.half), 1),
                s("td", Ot, i(e.leave), 1),
                s("td", Ut, [
                  s("strong", null, i(e.days_worked), 1)
                ])
              ]))), 128))
            ])
          ])
        ])
      ])
    ]));
  }
}, Wt = /* @__PURE__ */ Y(Bt, [["__scopeId", "data-v-4074153b"]]);
export {
  Wt as default
};
