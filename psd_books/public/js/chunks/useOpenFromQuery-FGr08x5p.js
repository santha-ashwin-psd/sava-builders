import { ac as c, z as e } from "./main-LIsCNLxg.js";
function s({ route: n, openByName: t, paramKey: f = "open" } = {}) {
  var o;
  if (!n || typeof t != "function") return;
  const i = (r) => {
    r && t(String(r));
  };
  i((o = n.query) == null ? void 0 : o[f]), c() && e(
    () => {
      var r;
      return (r = n.query) == null ? void 0 : r[f];
    },
    (r) => {
      r && i(r);
    }
  );
}
export {
  s as o
};
