import { _ as _t, y as ft, A as ht, o as pt, c as d, a as e, u as m, i as k, w as z, B as K, E as tt, d as p, D as yt, b as g, F as b, r as I, t as a, x as gt, n as S, f as M, e as et, h as y, g as T, j as wt, k as c } from "./main-B-h36tUF.js";
import { b as $, f as r } from "./format-BcJZDVG4.js";
import { _ as st } from "./SearchableSelect-DvprZSx5.js";
import { S as kt } from "./SummaryStrip-CRv1it8c.js";
const bt = { class: "sl-page" }, St = { class: "sl-filterbar" }, Ct = { class: "sl-fld sl-fld-search" }, Lt = { class: "sl-search-wrap" }, Mt = ["innerHTML"], Tt = { class: "sl-fld sl-fld-item" }, qt = { class: "sl-fld sl-fld-wh" }, Vt = { class: "sl-fld sl-fld-date" }, xt = { class: "sl-fld sl-fld-date" }, Ht = ["innerHTML"], It = ["disabled"], $t = ["innerHTML"], Et = {
  key: 1,
  class: "sl-toolbar"
}, Dt = { class: "sl-filter-pills" }, Ot = ["onClick"], Bt = { class: "sl-fpill-count" }, Nt = { class: "sl-toolbar-right" }, Rt = { class: "sl-result" }, Ut = { class: "sl-card" }, Ft = { class: "sl-table sl-desktop-table" }, Qt = ["innerHTML"], jt = ["innerHTML"], Wt = ["innerHTML"], At = ["innerHTML"], zt = ["innerHTML"], Kt = ["onClick"], Pt = { class: "mono-sm text-muted" }, Yt = ["title"], Gt = { class: "text-muted" }, Jt = {
  class: "text-muted",
  style: { "font-size": "12px" }
}, Xt = { class: "sl-voucher" }, Zt = {
  key: 0,
  class: "sl-wh-flow"
}, te = ["title"], ee = {
  key: 1,
  style: { color: "#9ca3af", "font-size": "11px" }
}, se = ["title"], le = {
  key: 1,
  class: "text-muted",
  style: { "font-size": "12px" }
}, oe = { class: "ta-r mono-sm" }, ae = { class: "ta-r mono-sm" }, ne = { key: 0 }, ie = {
  colspan: "9",
  class: "sl-empty"
}, re = { class: "sl-mobile-cards" }, ue = {
  key: 1,
  class: "sl-mc-empty"
}, ce = ["onClick"], de = { class: "sl-mc-top" }, me = { class: "sl-mc-date" }, ve = { class: "sl-mc-mid" }, _e = { class: "sl-mc-meta" }, fe = { class: "sl-dheader" }, he = ["innerHTML"], pe = { class: "sl-dh-top" }, ye = { class: "sl-dh-ico" }, ge = ["innerHTML"], we = { class: "sl-dh-title" }, ke = { class: "sl-dh-sub" }, be = {
  key: 0,
  style: { "margin-left": "6px" }
}, Se = { class: "sl-dh-amount" }, Ce = { class: "sl-dh-amt-lbl" }, Le = { class: "sl-dbody" }, Me = { class: "sl-section-hdr" }, Te = ["innerHTML"], qe = { class: "sl-meta-grid" }, Ve = {
  key: 0,
  style: { "margin-left": "6px" }
}, xe = { class: "sl-section-hdr" }, He = ["innerHTML"], Ie = { class: "sl-meta-grid" }, $e = { style: { color: "#2563eb" } }, Ee = ["innerHTML"], De = { class: "sl-dfooter" }, Oe = {
  __name: "StockLedger",
  setup(Be) {
    const { toast: P } = ft(), lt = wt(), v = y([]), q = y(!1), E = y(!1), F = y([]), Q = y([]), D = y(""), O = y("all"), C = y(!1), u = y(null), B = y("posting_date"), V = y("desc"), j = /* @__PURE__ */ new Date(), ot = new Date(j.getFullYear(), j.getMonth(), 1).toISOString().slice(0, 10), _ = ht({ item: "", warehouse: "", from_date: ot, to_date: j.toISOString().slice(0, 10) });
    function at(l) {
      const t = (n) => n.item_code + "|" + n.warehouse, s = (n, i) => String(n.posting_date || "").localeCompare(String(i.posting_date || "")) || String(n.posting_time || "").localeCompare(String(i.posting_time || "")) || String(n.creation || "").localeCompare(String(i.creation || "")), o = {};
      return l.filter((n) => !n.is_cancelled).sort(s).map((n) => {
        const i = t(n);
        return o[i] = Math.round(((o[i] || 0) + r(n.actual_qty)) * 1e4) / 1e4, { ...n, qty_after_transaction: o[i] };
      }).filter((n) => !n.is_cancelled && (!_.from_date || String(n.posting_date) >= _.from_date) && (!_.to_date || String(n.posting_date) <= _.to_date));
    }
    async function nt() {
      q.value = !0, E.value = !0;
      try {
        const t = [["company", "=", await et()]];
        _.item && t.push(["item_code", "=", _.item]), _.warehouse && t.push(["warehouse", "=", _.warehouse]), v.value = await M("Stock Ledger Entry", { fields: ["name", "posting_date", "posting_time", "creation", "item_code", "warehouse", "voucher_type", "voucher_no", "actual_qty", "qty_after_transaction", "stock_value_difference", "valuation_rate", "is_cancelled"], filters: t, limit: 1e5, order: "posting_date asc" }), v.value = at(v.value), await dt(), await mt();
      } catch (l) {
        P.error(l.message || "Failed to load stock ledger");
      } finally {
        q.value = !1;
      }
    }
    const N = T(() => {
      let l = v.value;
      if (O.value === "in" ? l = l.filter((t) => r(t.actual_qty) > 0) : O.value === "out" && (l = l.filter((t) => r(t.actual_qty) < 0)), D.value.trim()) {
        const t = D.value.toLowerCase();
        l = l.filter((s) => (s.item_code || "").toLowerCase().includes(t) || (s.item_name || "").toLowerCase().includes(t) || (s.voucher_no || "").toLowerCase().includes(t) || (s.warehouse || "").toLowerCase().includes(t) || (s.voucher_type || "").toLowerCase().includes(t));
      }
      return l;
    }), L = T(() => {
      const l = B.value;
      return [...N.value].sort((t, s) => {
        const o = t[l] ?? "", f = s[l] ?? "";
        let n = typeof o == "number" ? o - f : String(o).localeCompare(String(f));
        return n === 0 && l === "posting_date" && (n = String(t.posting_time || "").localeCompare(String(s.posting_time || "")) || String(t.creation || "").localeCompare(String(s.creation || ""))), V.value === "asc" ? n : -n;
      });
    });
    function x(l) {
      B.value === l ? V.value = V.value === "asc" ? "desc" : "asc" : (B.value = l, V.value = "asc");
    }
    function H(l) {
      return B.value !== l ? '<span style="color:#d1d5db">⇅</span>' : V.value === "asc" ? "↑" : "↓";
    }
    const it = T(() => [
      { key: "all", label: "All", count: v.value.length },
      { key: "in", label: "Inward", count: v.value.filter((l) => r(l.actual_qty) > 0).length },
      { key: "out", label: "Outward", count: v.value.filter((l) => r(l.actual_qty) < 0).length }
    ]), W = T(() => N.value.filter((l) => r(l.actual_qty) > 0).reduce((l, t) => l + r(t.actual_qty), 0)), A = T(() => N.value.filter((l) => r(l.actual_qty) < 0).reduce((l, t) => l + Math.abs(r(t.actual_qty)), 0)), rt = T(() => N.value.reduce((l, t) => l + r(t.stock_value_difference), 0));
    function Y(l) {
      u.value = l, C.value = !0;
    }
    function ut(l) {
      l.voucher_no && lt.push({ name: "stock-entries", query: { open: l.voucher_no } });
    }
    function R(l) {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "KES", minimumFractionDigits: 2 }).format(r(l));
    }
    function w(l) {
      return Number(r(l)).toLocaleString("en-US", { maximumFractionDigits: 3 });
    }
    function ct() {
      const l = L.value;
      if (!l.length) return;
      const t = (i) => {
        const h = i == null ? "" : String(i);
        return /[",\n]/.test(h) ? '"' + h.replace(/"/g, '""') + '"' : h;
      }, s = [["Date", "Item", "Warehouse", "Voucher Type", "Voucher #", "Stock Movement", "Qty In/Out", "Balance Qty", "Value Change", "Valuation Rate"].join(",")];
      for (const i of l)
        s.push([$(i.posting_date), i.item_code || "", i.warehouse || "", i.voucher_type || "", i.voucher_no || "", [i.wh_from, i.wh_to].filter(Boolean).join(" → "), r(i.actual_qty), r(i.qty_after_transaction), r(i.stock_value_difference), r(i.valuation_rate)].map(t).join(","));
      const o = new Blob(["\uFEFF" + s.join(`\r
`)], { type: "text/csv;charset=utf-8;" }), f = URL.createObjectURL(o), n = document.createElement("a");
      n.href = f, n.download = `stock_ledger_${_.from_date}_to_${_.to_date}.csv`, n.click(), URL.revokeObjectURL(f), P.success(`Exported ${l.length} row(s)`);
    }
    async function dt() {
      const l = [...new Set(v.value.map((t) => t.item_code).filter(Boolean))];
      if (l.length)
        try {
          const t = await M("Item", { fields: ["name", "item_name"], filters: [["name", "in", l]], limit: 1e5 }), s = {};
          t.forEach((o) => {
            s[o.name] = o.item_name;
          }), v.value = v.value.map((o) => ({ ...o, item_name: s[o.item_code] || o.item_code }));
        } catch {
          v.value = v.value.map((t) => ({ ...t, item_name: t.item_code }));
        }
    }
    function G(l) {
      if (!l) return "";
      const t = String(l).split(" - ");
      return t[0].length > 18 ? t[0].slice(0, 16) + "…" : t[0];
    }
    async function mt() {
      const l = [...new Set(v.value.filter((t) => t.voucher_type === "Stock Entry" && t.voucher_no).map((t) => t.voucher_no))];
      if (l.length)
        try {
          const t = {}, s = {};
          for (let o = 0; o < l.length; o += 300) {
            const f = l.slice(o, o + 300);
            (await M("Stock Entry", { fields: ["name", "from_warehouse", "to_warehouse"], filters: [["name", "in", f]], limit: 1e5 }) || []).forEach((h) => {
              t[h.name] = h;
            }), (await M("Stock Entry Detail", { fields: ["parent", "item_code", "s_warehouse", "t_warehouse"], filters: [["parent", "in", f]], limit: 1e5 }) || []).forEach((h) => {
              const Z = h.parent + "|" + h.item_code;
              (s[Z] || (s[Z] = [])).push(h);
            });
          }
          v.value = v.value.map((o) => {
            if (o.voucher_type !== "Stock Entry") return o;
            const f = t[o.voucher_no] || {}, n = (s[o.voucher_no + "|" + o.item_code] || []).map((h) => ({ from: h.s_warehouse || f.from_warehouse || "", to: h.t_warehouse || f.to_warehouse || "" })), i = n.find((h) => h.from === o.warehouse || h.to === o.warehouse) || n[0] || { from: f.from_warehouse || "", to: f.to_warehouse || "" };
            return { ...o, wh_from: i.from, wh_to: i.to };
          });
        } catch {
        }
    }
    const U = y(null);
    function vt(l) {
      U.value = l && l.value ? { label: l.label, value: l.value } : null;
    }
    async function J(l = "") {
      try {
        const s = (await M("Item", { fields: ["name", "item_name"], filters: l ? [["item_name", "like", "%" + l + "%"]] : [], order: "item_name asc", limit: 200 })).map((f) => ({ label: f.item_name || f.name, value: f.name })), o = U.value;
        _.item && o && o.value === _.item && !s.some((f) => f.value === o.value) && s.unshift(o), F.value = s;
      } catch {
        F.value = U.value ? [U.value] : [];
      }
    }
    async function X(l = "") {
      try {
        const t = await et(), s = await M("Warehouse", { fields: ["name"], filters: [["company", "=", t], ["is_group", "=", 0], ...l ? [["name", "like", `%${l}%`]] : []], limit: 20 });
        Q.value = s.map((o) => ({ label: o.name, value: o.name }));
      } catch {
        Q.value = [];
      }
    }
    return pt(() => {
      J(""), X("");
    }), (l, t) => (c(), d("div", bt, [
      e("div", St, [
        e("div", Ct, [
          t[14] || (t[14] = e("label", { class: "sl-fld-lbl" }, "Search", -1)),
          e("div", Lt, [
            e("span", {
              innerHTML: m(k)("search", 13),
              style: { color: "#94a3b8", "flex-shrink": "0" }
            }, null, 8, Mt),
            z(e("input", {
              "onUpdate:modelValue": t[0] || (t[0] = (s) => D.value = s),
              placeholder: "Search item / voucher / warehouse…",
              class: "sl-search-input"
            }, null, 512), [
              [K, D.value]
            ])
          ])
        ]),
        e("div", Tt, [
          t[15] || (t[15] = e("label", { class: "sl-fld-lbl" }, "Item", -1)),
          tt(st, {
            modelValue: _.item,
            "onUpdate:modelValue": t[1] || (t[1] = (s) => _.item = s),
            options: F.value,
            placeholder: "All items",
            onSearch: J,
            onSelect: vt
          }, null, 8, ["modelValue", "options"])
        ]),
        e("div", qt, [
          t[16] || (t[16] = e("label", { class: "sl-fld-lbl" }, "Warehouse", -1)),
          tt(st, {
            modelValue: _.warehouse,
            "onUpdate:modelValue": t[2] || (t[2] = (s) => _.warehouse = s),
            options: Q.value,
            placeholder: "All warehouses",
            onSearch: X
          }, null, 8, ["modelValue", "options"])
        ]),
        e("div", Vt, [
          t[17] || (t[17] = e("label", { class: "sl-fld-lbl" }, "From", -1)),
          z(e("input", {
            "onUpdate:modelValue": t[3] || (t[3] = (s) => _.from_date = s),
            type: "date",
            class: "sl-input"
          }, null, 512), [
            [K, _.from_date]
          ])
        ]),
        e("div", xt, [
          t[18] || (t[18] = e("label", { class: "sl-fld-lbl" }, "To", -1)),
          z(e("input", {
            "onUpdate:modelValue": t[4] || (t[4] = (s) => _.to_date = s),
            type: "date",
            class: "sl-input"
          }, null, 512), [
            [K, _.to_date]
          ])
        ]),
        e("button", {
          class: "sl-btn-primary",
          onClick: nt
        }, [
          e("span", {
            innerHTML: m(k)("refresh", 13)
          }, null, 8, Ht),
          t[19] || (t[19] = p(" Run", -1))
        ]),
        e("button", {
          class: "sl-btn-ghost",
          onClick: ct,
          disabled: !v.value.length
        }, [
          e("span", {
            innerHTML: m(k)("download", 13)
          }, null, 8, $t),
          t[20] || (t[20] = p(" Export", -1))
        ], 8, It)
      ]),
      !q.value && v.value.length ? (c(), yt(kt, {
        key: 0,
        cards: [
          { label: "Inward Qty", tone: "success", value: w(W.value), valueClass: "green" },
          { label: "Outward Qty", tone: "danger", value: w(A.value), valueClass: "red" },
          { label: "Net Qty", tone: "accent", value: w(W.value - A.value), valueClass: W.value - A.value >= 0 ? "green" : "red" },
          { label: "Stock Value", tone: "info", value: R(rt.value), valueClass: "blue" }
        ]
      }, null, 8, ["cards"])) : g("", !0),
      E.value && v.value.length ? (c(), d("div", Et, [
        e("div", Dt, [
          (c(!0), d(b, null, I(it.value, (s) => (c(), d("button", {
            key: s.key,
            class: S(["sl-fpill", { active: O.value === s.key }]),
            onClick: (o) => O.value = s.key
          }, [
            p(a(s.label) + " ", 1),
            e("span", Bt, a(s.count), 1)
          ], 10, Ot))), 128))
        ]),
        e("div", Nt, [
          e("span", Rt, a(L.value.length) + " of " + a(v.value.length), 1)
        ])
      ])) : g("", !0),
      e("div", Ut, [
        e("table", Ft, [
          e("thead", null, [
            e("tr", null, [
              e("th", {
                onClick: t[5] || (t[5] = (s) => x("posting_date")),
                class: "sortable"
              }, [
                t[21] || (t[21] = p("Date ", -1)),
                e("span", {
                  innerHTML: H("posting_date")
                }, null, 8, Qt)
              ]),
              e("th", {
                onClick: t[6] || (t[6] = (s) => x("item_name")),
                class: "sortable"
              }, [
                t[22] || (t[22] = p("Item ", -1)),
                e("span", {
                  innerHTML: H("item_name")
                }, null, 8, jt)
              ]),
              e("th", {
                onClick: t[7] || (t[7] = (s) => x("warehouse")),
                class: "sortable"
              }, [
                t[23] || (t[23] = p("Warehouse ", -1)),
                e("span", {
                  innerHTML: H("warehouse")
                }, null, 8, Wt)
              ]),
              t[26] || (t[26] = e("th", null, "Voucher Type", -1)),
              t[27] || (t[27] = e("th", null, "Voucher #", -1)),
              t[28] || (t[28] = e("th", null, "Stock Movement", -1)),
              e("th", {
                onClick: t[8] || (t[8] = (s) => x("actual_qty")),
                class: "sortable ta-r"
              }, [
                t[24] || (t[24] = p("Qty In/Out ", -1)),
                e("span", {
                  innerHTML: H("actual_qty")
                }, null, 8, At)
              ]),
              e("th", {
                onClick: t[9] || (t[9] = (s) => x("qty_after_transaction")),
                class: "sortable ta-r"
              }, [
                t[25] || (t[25] = p("Balance Qty ", -1)),
                e("span", {
                  innerHTML: H("qty_after_transaction")
                }, null, 8, zt)
              ]),
              t[29] || (t[29] = e("th", { class: "ta-r" }, "Value", -1))
            ])
          ]),
          e("tbody", null, [
            q.value ? (c(), d(b, { key: 0 }, I(10, (s) => e("tr", { key: s }, [...t[30] || (t[30] = [
              e("td", { colspan: "9" }, [
                e("div", { class: "sl-shimmer" })
              ], -1)
            ])])), 64)) : (c(), d(b, { key: 1 }, [
              (c(!0), d(b, null, I(L.value, (s) => (c(), d("tr", {
                key: s.name,
                class: "sl-row",
                onClick: (o) => Y(s)
              }, [
                e("td", Pt, a(m($)(s.posting_date)), 1),
                e("td", {
                  class: "font-medium",
                  title: s.item_code
                }, a(s.item_name || s.item_code), 9, Yt),
                e("td", Gt, a(s.warehouse), 1),
                e("td", Jt, a(s.voucher_type), 1),
                e("td", null, [
                  e("span", Xt, a(s.voucher_no), 1)
                ]),
                e("td", null, [
                  s.wh_from || s.wh_to ? (c(), d("div", Zt, [
                    s.wh_from ? (c(), d("span", {
                      key: 0,
                      class: "sl-wh-tag",
                      title: s.wh_from
                    }, a(G(s.wh_from)), 9, te)) : g("", !0),
                    s.wh_from && s.wh_to ? (c(), d("span", ee, "→")) : g("", !0),
                    s.wh_to ? (c(), d("span", {
                      key: 2,
                      class: "sl-wh-tag sl-wh-tag-to",
                      title: s.wh_to
                    }, a(G(s.wh_to)), 9, se)) : g("", !0)
                  ])) : (c(), d("span", le, "—"))
                ]),
                e("td", {
                  class: S(["ta-r mono-sm", m(r)(s.actual_qty) > 0 ? "green" : "red"])
                }, a(m(r)(s.actual_qty) > 0 ? "+" : "") + a(w(s.actual_qty)), 3),
                e("td", oe, a(w(s.qty_after_transaction)), 1),
                e("td", ae, a(R(s.stock_value_difference)), 1)
              ], 8, Kt))), 128)),
              L.value.length ? g("", !0) : (c(), d("tr", ne, [
                e("td", ie, a(E.value ? v.value.length ? "No entries match this filter" : "No ledger entries found" : "Run to view stock ledger"), 1)
              ]))
            ], 64))
          ])
        ]),
        e("div", re, [
          q.value ? (c(), d(b, { key: 0 }, I(6, (s) => e("div", {
            key: s,
            class: "sl-mobile-card sl-mc--skeleton"
          }, [...t[31] || (t[31] = [
            e("div", {
              class: "sl-mc-shimmer",
              style: { height: "13px", width: "55%", "margin-bottom": "8px" }
            }, null, -1),
            e("div", {
              class: "sl-mc-shimmer",
              style: { height: "11px", width: "40%", "margin-bottom": "6px" }
            }, null, -1),
            e("div", {
              class: "sl-mc-shimmer",
              style: { height: "11px", width: "65%" }
            }, null, -1)
          ])])), 64)) : L.value.length ? (c(!0), d(b, { key: 2 }, I(L.value, (s) => (c(), d("div", {
            key: s.name,
            class: "sl-mobile-card",
            onClick: (o) => Y(s)
          }, [
            e("div", de, [
              e("span", me, a(m($)(s.posting_date)), 1),
              e("span", {
                class: S(m(r)(s.actual_qty) > 0 ? "sl-mc-pos" : "sl-mc-neg")
              }, a(m(r)(s.actual_qty) > 0 ? "+" : "") + a(w(s.actual_qty)), 3)
            ]),
            e("div", ve, a(s.item_name || s.item_code), 1),
            e("div", _e, [
              e("span", null, a(s.voucher_type) + " · " + a(s.voucher_no), 1),
              e("span", null, "Bal: " + a(w(s.qty_after_transaction)), 1)
            ])
          ], 8, ce))), 128)) : (c(), d("div", ue, [
            t[32] || (t[32] = e("div", { style: { "font-size": "32px", "margin-bottom": "8px" } }, "📒", -1)),
            e("div", null, a(E.value ? v.value.length ? "No entries match" : "No ledger entries" : "Run filters to view ledger"), 1)
          ]))
        ])
      ]),
      C.value ? (c(), d("div", {
        key: 2,
        class: "sl-overlay",
        onClick: t[10] || (t[10] = gt((s) => C.value = !1, ["self"]))
      })) : g("", !0),
      e("div", {
        class: S(["sl-drawer", { open: C.value }])
      }, [
        u.value ? (c(), d(b, { key: 0 }, [
          e("div", fe, [
            e("button", {
              class: "sl-dclose",
              onClick: t[11] || (t[11] = (s) => C.value = !1)
            }, [
              e("span", {
                innerHTML: m(k)("x", 16)
              }, null, 8, he)
            ]),
            e("div", pe, [
              e("div", ye, [
                e("span", {
                  innerHTML: m(k)("ledger", 20)
                }, null, 8, ge)
              ]),
              e("div", null, [
                e("div", we, a(u.value.item_code), 1),
                e("div", ke, [
                  p(a(u.value.warehouse) + " · " + a(m($)(u.value.posting_date)), 1),
                  u.value.posting_time ? (c(), d("span", be, a(String(u.value.posting_time).slice(0, 8)), 1)) : g("", !0)
                ])
              ]),
              e("span", {
                class: S(["sl-badge", m(r)(u.value.actual_qty) >= 0 ? "badge-green" : "badge-red"])
              }, a(m(r)(u.value.actual_qty) >= 0 ? "Inward" : "Outward"), 3)
            ]),
            e("div", Se, [
              e("div", Ce, "Quantity " + a(m(r)(u.value.actual_qty) >= 0 ? "In" : "Out"), 1),
              e("div", {
                class: S(["sl-dh-amt-val", m(r)(u.value.actual_qty) >= 0 ? "green" : "red"])
              }, a(m(r)(u.value.actual_qty) > 0 ? "+" : "") + a(w(u.value.actual_qty)), 3)
            ])
          ]),
          e("div", Le, [
            e("div", Me, [
              e("span", {
                innerHTML: m(k)("info", 13)
              }, null, 8, Te),
              t[33] || (t[33] = p(" Movement", -1))
            ]),
            e("div", qe, [
              e("div", null, [
                t[34] || (t[34] = e("div", { class: "sl-meta-lbl" }, "Balance After", -1)),
                e("div", null, a(w(u.value.qty_after_transaction)), 1)
              ]),
              e("div", null, [
                t[35] || (t[35] = e("div", { class: "sl-meta-lbl" }, "Valuation Rate", -1)),
                e("div", null, a(R(u.value.valuation_rate)), 1)
              ]),
              e("div", null, [
                t[36] || (t[36] = e("div", { class: "sl-meta-lbl" }, "Value Change", -1)),
                e("div", {
                  class: S(m(r)(u.value.stock_value_difference) >= 0 ? "green" : "red")
                }, a(R(u.value.stock_value_difference)), 3)
              ]),
              e("div", null, [
                t[37] || (t[37] = e("div", { class: "sl-meta-lbl" }, "Posting Date", -1)),
                e("div", null, [
                  p(a(m($)(u.value.posting_date)), 1),
                  u.value.posting_time ? (c(), d("span", Ve, a(String(u.value.posting_time).slice(0, 8)), 1)) : g("", !0)
                ])
              ])
            ]),
            e("div", xe, [
              e("span", {
                innerHTML: m(k)("file", 13)
              }, null, 8, He),
              t[38] || (t[38] = p(" Source Voucher", -1))
            ]),
            e("div", Ie, [
              e("div", null, [
                t[39] || (t[39] = e("div", { class: "sl-meta-lbl" }, "Type", -1)),
                e("div", null, a(u.value.voucher_type || "—"), 1)
              ]),
              e("div", null, [
                t[40] || (t[40] = e("div", { class: "sl-meta-lbl" }, "Number", -1)),
                e("div", $e, a(u.value.voucher_no || "—"), 1)
              ])
            ]),
            u.value.voucher_type === "Stock Entry" ? (c(), d("button", {
              key: 0,
              class: "sl-link-btn",
              onClick: t[12] || (t[12] = (s) => ut(u.value))
            }, [
              e("span", {
                innerHTML: m(k)("ext", 14)
              }, null, 8, Ee),
              t[41] || (t[41] = p(" Open Stock Entry ", -1))
            ])) : g("", !0)
          ]),
          e("div", De, [
            e("button", {
              class: "sl-btn-ghost",
              onClick: t[13] || (t[13] = (s) => C.value = !1)
            }, "Close")
          ])
        ], 64)) : g("", !0)
      ], 2)
    ]));
  }
}, Qe = /* @__PURE__ */ _t(Oe, [["__scopeId", "data-v-4abeb7e6"]]);
export {
  Qe as default
};
