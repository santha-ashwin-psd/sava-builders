const f = new TextEncoder(), u = (() => {
  const e = new Uint32Array(256);
  for (let t = 0; t < 256; t++) {
    let n = t;
    for (let l = 0; l < 8; l++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
    e[t] = n >>> 0;
  }
  return e;
})();
function g(e) {
  let t = 4294967295;
  for (let n = 0; n < e.length; n++) t = u[(t ^ e[n]) & 255] ^ t >>> 8;
  return (t ^ 4294967295) >>> 0;
}
const o = (e) => [e & 255, e >>> 8 & 255], c = (e) => [e & 255, e >>> 8 & 255, e >>> 16 & 255, e >>> 24 & 255];
function y(e) {
  const t = [], n = [];
  let l = 0;
  for (const r of e) {
    const m = f.encode(r.name), p = g(r.data), d = r.data.length, h = new Uint8Array([
      ...c(67324752),
      ...o(20),
      ...o(0),
      ...o(0),
      ...o(0),
      ...o(33),
      ...c(p),
      ...c(d),
      ...c(d),
      ...o(m.length),
      ...o(0)
    ]);
    t.push(h, m, r.data), n.push({ name: m, crc: p, size: d, offset: l }), l += h.length + m.length + d;
  }
  const i = l;
  let s = 0;
  for (const r of n) {
    const m = new Uint8Array([
      ...c(33639248),
      ...o(20),
      ...o(20),
      ...o(0),
      ...o(0),
      ...o(0),
      ...o(33),
      ...c(r.crc),
      ...c(r.size),
      ...c(r.size),
      ...o(r.name.length),
      ...o(0),
      ...o(0),
      ...o(0),
      ...o(0),
      ...c(0),
      ...c(r.offset)
    ]);
    t.push(m, r.name), s += m.length + r.name.length;
  }
  const a = new Uint8Array([
    ...c(101010256),
    ...o(0),
    ...o(0),
    ...o(n.length),
    ...o(n.length),
    ...c(s),
    ...c(i),
    ...o(0)
  ]);
  return t.push(a), new Blob(t, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function x(e) {
  return String(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function b(e) {
  let t = "";
  for (e += 1; e > 0; ) {
    const n = (e - 1) % 26;
    t = String.fromCharCode(65 + n) + t, e = Math.floor((e - 1) / 26);
  }
  return t;
}
function T(e, t) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${[e, ...t].map((i, s) => {
    const a = i.map((r, m) => {
      const p = b(m) + (s + 1);
      return s === 0 ? `<c r="${p}" s="1" t="inlineStr"><is><t xml:space="preserve">${x(r ?? "")}</t></is></c>` : typeof r == "number" && isFinite(r) ? `<c r="${p}" s="2"><v>${r}</v></c>` : `<c r="${p}" t="inlineStr"><is><t xml:space="preserve">${x(r ?? "")}</t></is></c>`;
    }).join("");
    return `<row r="${s + 1}">${a}</row>`;
  }).join("")}</sheetData></worksheet>`;
}
const w = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>', I = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>', k = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>', R = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets></workbook>', v = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
function S(e, t, n) {
  const l = [
    { name: "[Content_Types].xml", data: f.encode(I) },
    { name: "_rels/.rels", data: f.encode(k) },
    { name: "xl/workbook.xml", data: f.encode(R) },
    { name: "xl/_rels/workbook.xml.rels", data: f.encode(v) },
    { name: "xl/styles.xml", data: f.encode(w) },
    { name: "xl/worksheets/sheet1.xml", data: f.encode(T(t, n)) }
  ], i = y(l), s = URL.createObjectURL(i), a = document.createElement("a");
  a.href = s, a.download = e, a.click(), URL.revokeObjectURL(s);
}
function C(e) {
  const t = [];
  let n = [], l = "", i = !1;
  for (let s = 0; s < e.length; s++) {
    const a = e[s];
    i ? a === '"' ? e[s + 1] === '"' ? (l += '"', s++) : i = !1 : l += a : a === '"' ? i = !0 : a === "," ? (n.push(l), l = "") : a === `
` || a === "\r" ? (a === "\r" && e[s + 1] === `
` && s++, n.push(l), t.push(n), n = [], l = "") : l += a;
  }
  return (l !== "" || n.length) && (n.push(l), t.push(n)), t.filter((s) => !(s.length === 1 && s[0] === "")).map((s) => s.map(F));
}
function F(e) {
  const t = e.trim();
  return /^-?(0|[1-9]\d{0,2}(,\d{3})+|[1-9]\d*)(\.\d+)?$/.test(t) ? Number(t.replace(/,/g, "")) : e;
}
export {
  C as c,
  S as d
};
