<template>
<div class="list-page ea-page">

  <!-- Filters -->
  <div class="ea-card">
    <div class="ea-grid">
      <label class="ea-field">
        <span class="ea-lbl">Date</span>
        <input type="date" v-model="date" :max="todayStr" class="ea-input" @change="onDateChange"/>
      </label>
      <label class="ea-field">
        <span class="ea-lbl">Status</span>
        <span class="ea-sel">
          <span class="ea-dot" :class="badge(status)"></span>
          <select v-model="status" class="ea-input ea-input-dot">
            <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
          </select>
        </span>
      </label>
      <label class="ea-field">
        <span class="ea-lbl">Project</span>
        <select v-model="project" class="ea-input" @change="onFilterChange">
          <option value="">All projects</option>
          <option v-for="p in projectOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
        </select>
      </label>
      <label class="ea-field">
        <span class="ea-lbl">Department</span>
        <select v-model="department" class="ea-input" @change="onFilterChange">
          <option value="">All departments</option>
          <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
        </select>
      </label>
      <label class="ea-field">
        <span class="ea-lbl">Designation</span>
        <select v-model="designation" class="ea-input" @change="onFilterChange">
          <option value="">All designations</option>
          <option v-for="d in designations" :key="d" :value="d">{{ d }}</option>
        </select>
      </label>
    </div>
    <div class="ea-actions">
      <button type="button" class="ea-btn ea-btn-ghost" :disabled="loading" @click="getEmployees">
        <span v-html="icon('refresh',16)"></span> Get Employees
      </button>
      <button type="button" class="ea-btn ea-btn-primary" :disabled="!canMark || !selected.length || saving"
        :title="markTitle" @click="mark">
        <span v-html="icon('check',16)"></span> Mark Attendance<template v-if="selected.length"> ({{ selected.length }})</template>
      </button>
    </div>
    <p v-if="!canMark" class="ea-note">
      Read-only. Marking attendance is limited to {{ rolesText }}.
    </p>
  </div>

  <!-- Employee picker -->
  <div v-if="loaded" class="ea-card">
    <div class="ea-bar">
      <strong class="ea-h">Employees</strong>
      <span class="ea-muted">{{ unmarkedCount }} to mark<template v-if="selected.length"> · {{ selected.length }} selected</template><template v-if="employees.length - unmarkedCount"> · {{ employees.length - unmarkedCount }} already marked</template></span>
      <span class="ea-spacer"></span>
      <button type="button" class="ea-btn ea-btn-sm" :disabled="!canMark || !unmarkedCount" @click="selectAll">Select All</button>
      <button type="button" class="ea-btn ea-btn-sm" :disabled="!selected.length" @click="selected = []">Unselect All</button>
    </div>
    <p v-if="!employees.length" class="ea-empty">No Active employees match these filters.</p>
    <div v-else class="ea-picks">
      <label v-for="e in employees" :key="e.name" class="ea-pick" :class="{ done: e.marked, on: selected.includes(e.name) }">
        <input type="checkbox" :value="e.name" v-model="selected" :disabled="!canMark || !!e.marked"/>
        <span class="ea-av">{{ initials(e.employee_name) }}</span>
        <span class="ea-pick-main">
          <span class="ea-pick-name">{{ e.employee_name }}</span>
          <span class="ea-pick-id">ID: {{ e.id_no || e.name }}</span>
        </span>
        <span v-if="e.designation" class="ea-desig">{{ e.designation }}</span>
        <span v-if="e.marked" class="ea-badge" :class="badge(e.marked.status)">{{ e.marked.status }}</span>
      </label>
    </div>
  </div>

  <!-- Marked attendance -->
  <div class="ea-card ea-table-card">
    <div class="ea-bar">
      <strong class="ea-h">Marked Attendance</strong>
      <span class="ea-muted">{{ date }} · {{ marked.length }} marked</span>
    </div>
    <div class="ea-scroll">
      <table class="ea-tbl">
        <thead><tr>
          <th style="width:56px">#</th><th>Employee</th><!-- Project column hidden --><th>Status</th><th>Marked by</th>
        </tr></thead>
        <tbody>
          <tr v-if="markedLoading"><td colspan="4" class="ea-empty">Loading…</td></tr>
          <tr v-else-if="!marked.length"><td colspan="4" class="ea-empty ea-empty-big">
            <span class="ea-empty-ico" v-html="icon('calendar',30)"></span>
            <p class="ea-empty-title">No marked attendance yet</p>
            <p class="ea-empty-sub">Select employees above and click 'Mark Attendance' to record attendance for this date.</p>
          </td></tr>
          <tr v-for="(r, i) in marked" :key="r.name">
            <td>{{ i + 1 }}</td>
            <td>{{ r.employee }} : {{ r.employee_name }}</td>
            <!-- Project column hidden: <td>{{ projectLabel(r.project) }}</td> -->
            <td>
              <select v-if="canMark" class="ea-input ea-input-sm" :class="badge(r.status)" :value="r.status"
                @change="changeStatus(r, $event.target.value)">
                <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
              </select>
              <span v-else class="ea-badge" :class="badge(r.status)">{{ r.status }}</span>
            </td>
            <td class="ea-muted">{{ r.marked_by || "—" }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

</div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useToast } from "../composables/useToast.js";
import { apiGET, apiPOST, apiList, resolveCompany } from "../api/client.js";
import { useProjectOptions } from "../composables/useProjectOptions.js";
import { usePermissions } from "../composables/usePermissions.js";
import { icon } from "../utils/icons.js";

const API = "psd_books.api.employee_attendance.";
const STATUSES = ["Present", "Absent", "Half Day", "On Leave"];
const DOCTYPE = "Employee Attendance";

const { toast } = useToast();
const { isAdmin, flags } = usePermissions();
const { projects: projectOptions, fetchProjects } = useProjectOptions();

function localToday() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const todayStr = localToday();

const date = ref(todayStr);
const status = ref("Present");
const project = ref("");
const department = ref("");
const designation = ref("");
const departments = ref([]);
const designations = ref([]);
const employees = ref([]);
const selected = ref([]);
const marked = ref([]);
const loaded = ref(false);
const loading = ref(false);
const saving = ref(false);
const markedLoading = ref(false);

// The server enforces who may mark (and a Site Engineer only for employees on their own project);
// these flags only disable the buttons.
const access = computed(() => flags.value.doc_access?.[DOCTYPE] || {});
const canMark = computed(() => isAdmin.value || !!access.value.create);
const rolesText = computed(() => {
  const r = access.value.write_roles || [];
  return ["Books Admin", ...r].join(", ");
});
const markTitle = computed(() => {
  if (!canMark.value) return `Only ${rolesText.value} can mark attendance`;
  return selected.value.length ? "" : "Tick at least one employee";
});
const unmarkedCount = computed(() => employees.value.filter((e) => !e.marked).length);

const projectNames = computed(() => Object.fromEntries(projectOptions.value.map((p) => [p.value, p.label])));
function projectLabel(name) { return name ? (projectNames.value[name] || name) : "—"; }

function initials(name) {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  return ((w[0] || "")[0] || "").toUpperCase() + ((w[1] || "")[0] || "").toUpperCase();
}

function badge(s) {
  return { Present: "is-present", Absent: "is-absent", "Half Day": "is-half", "On Leave": "is-leave" }[s] || "";
}

async function loadFilterValues() {
  try {
    const company = await resolveCompany();
    const rows = (await apiList("Employee", {
      fields: ["department", "designation"],
      filters: company ? [["company", "=", company]] : [],
      limit: 1000,
    })) || [];
    const uniq = (k) => [...new Set(rows.map((r) => r[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    departments.value = uniq("department");
    designations.value = uniq("designation");
  } catch (e) {
    departments.value = []; designations.value = [];
  }
}

function params() {
  return { date: date.value, project: project.value, department: department.value, designation: designation.value };
}

async function getEmployees() {
  if (!date.value) { toast.error("Select the date"); return; }
  loading.value = true;
  try {
    employees.value = (await apiGET(API + "get_employees", params())) || [];
    selected.value = [];
    loaded.value = true;
    await loadMarked();
  } catch (e) {
    toast.error("Could not load employees: " + e.message);
  } finally {
    loading.value = false;
  }
}

async function loadMarked() {
  markedLoading.value = true;
  try {
    marked.value = (await apiGET(API + "marked_list", { date: date.value, project: project.value })) || [];
  } catch (e) {
    marked.value = [];
    toast.error("Could not load marked attendance: " + e.message);
  } finally {
    markedLoading.value = false;
  }
}

function onDateChange() {
  // A different date has different marks, so the picker must be fetched again.
  loaded.value = false; employees.value = []; selected.value = [];
  if (date.value) loadMarked();
}
function onFilterChange() {
  loaded.value = false; employees.value = []; selected.value = [];
  loadMarked();
}

function selectAll() {
  selected.value = employees.value.filter((e) => !e.marked).map((e) => e.name);
}

async function mark() {
  if (!selected.value.length) return;
  saving.value = true;
  try {
    const r = await apiPOST(API + "mark_attendance",
      { date: date.value, status: status.value, employees: selected.value },
      { module: "admin", action: "write" });
    if (r?.created) toast.success(`${r.created} marked ${status.value}`);
    for (const s of r?.skipped || []) toast.error(`${s.employee}: ${s.reason}`);
    await getEmployees();
  } catch (e) {
    toast.error("Could not mark attendance: " + e.message);
  } finally {
    saving.value = false;
  }
}

async function changeStatus(row, value) {
  if (value === row.status) return;
  try {
    await apiPOST(API + "update_status", { name: row.name, status: value }, { module: "admin", action: "write" });
    toast.success(`${row.employee_name}: ${value}`);
  } catch (e) {
    toast.error("Could not change status: " + e.message);
  }
  if (loaded.value) await getEmployees(); else await loadMarked();
}

onMounted(async () => {
  fetchProjects("");
  loadFilterValues();
  loadMarked();
});
</script>

<style scoped>
.ea-page {
  --ea-blue: #1a6ef7; --ea-blue-dark: #1558d6; --ea-ink: #0f172a; --ea-text: #334155;
  --ea-muted: #64748b; --ea-line: #e8edf3;
  display: flex; flex-direction: column; gap: 20px; color: var(--ea-text);
}
.ea-card {
  background: #fff; border: 1px solid var(--ea-line); border-radius: 16px; padding: 16px;
  box-shadow: 0 1px 2px rgba(15,23,42,.03);
}
.ea-table-card { padding: 0; overflow: hidden; }
.ea-table-card .ea-bar { padding: 16px 16px 8px; }
.ea-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; }
.ea-field { display: flex; flex-direction: column; gap: 6px; }
.ea-lbl { font-size: 13px; color: var(--ea-muted); font-weight: 500; }
.ea-input {
  height: 38px; padding: 0 12px; border: 1px solid var(--ea-line); border-radius: 8px; background: #fff;
  font: inherit; font-size: 13.5px; color: var(--ea-ink); min-width: 0;
}
.ea-input:focus { outline: none; border-color: var(--ea-blue); box-shadow: 0 0 0 3px rgba(26,110,247,.12); }
.ea-input-sm { height: 30px; font-size: 13px; font-weight: 600; border-radius: 999px; padding: 0 10px; }
.ea-actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
.ea-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 38px; padding: 0 16px;
  border-radius: 10px; border: 1px solid var(--ea-line); background: #fff; color: var(--ea-ink);
  font: inherit; font-size: 13.5px; font-weight: 500; cursor: pointer; white-space: nowrap;
}
.ea-btn > span { display: inline-flex; }
.ea-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
.ea-btn:disabled { opacity: .5; cursor: not-allowed; }
.ea-btn-sm { height: 32px; padding: 0 12px; font-size: 13px; }
.ea-btn-primary { background: var(--ea-blue); border-color: var(--ea-blue); color: #fff; font-weight: 600; }
.ea-btn-primary:hover:not(:disabled) { background: var(--ea-blue-dark); border-color: var(--ea-blue-dark); }
.ea-note { margin: 12px 0 0; font-size: 13px; color: var(--ea-muted); }
.ea-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.ea-h { color: var(--ea-ink); font-size: 15px; }
.ea-spacer { flex: 1; }
.ea-muted { color: var(--ea-muted); font-size: 13px; }
.ea-picks { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.ea-pick {
  display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 58px; padding: 8px 12px;
  border: 1px solid var(--ea-line); border-radius: 12px; background: #fff; cursor: pointer;
  transition: background .12s, border-color .12s;
}
.ea-pick:hover:not(.done) { border-color: #cbd5e1; }
.ea-pick.on { background: #eef4ff; border-color: #bcd3fb; }
.ea-pick.done { cursor: default; background: #f8fafc; }
.ea-pick input[type=checkbox] { width: 16px; height: 16px; accent-color: var(--ea-blue); flex-shrink: 0; }
.ea-av {
  width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;
  background: #e6edfb; color: #3b5fa8; font-size: 12.5px; font-weight: 600;
}
.ea-pick.on .ea-av { background: #d6e4fc; }
.ea-pick-main { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.ea-pick-name { font-weight: 600; font-size: 13.5px; color: var(--ea-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ea-pick-id { font-size: 12px; color: var(--ea-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ea-desig {
  flex-shrink: 0; max-width: 42%; padding: 3px 9px; border: 1px solid var(--ea-line); border-radius: 8px; background: #fff;
  font-size: 11.5px; color: var(--ea-text); text-align: center; line-height: 1.25;
}
.ea-sel { position: relative; display: block; }
.ea-sel .ea-input { width: 100%; }
.ea-input-dot { padding-left: 28px; }
.ea-dot { position: absolute; left: 12px; top: 50%; width: 9px; height: 9px; margin-top: -4.5px; border-radius: 50%; background: #94a3b8; pointer-events: none; }
.ea-dot.is-present { background: #22c55e; }
.ea-dot.is-absent { background: #ef4444; }
.ea-dot.is-half { background: #f59e0b; }
.ea-dot.is-leave { background: #3b82f6; }
.ea-badge {
  display: inline-flex; align-items: center; height: 26px; padding: 0 12px; border-radius: 999px;
  font-size: 12.5px; font-weight: 600; background: #f1f5f9; color: #64748b;
}
.is-present { background: #dcfce7; color: #15803d; }
.is-absent { background: #fee2e2; color: #b91c1c; }
.is-half { background: #fef3c7; color: #b45309; }
.is-leave { background: #dbeafe; color: #1d4ed8; }
.ea-scroll { overflow-x: auto; }
.ea-tbl { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 14px; }
.ea-tbl thead th {
  padding: 12px 16px; text-align: left; font-size: 13px; font-weight: 500; color: var(--ea-muted);
  background: #f8fafc; border-bottom: 1px solid var(--ea-line); white-space: nowrap;
}
.ea-tbl tbody td { padding: 10px 16px; border-bottom: 1px solid var(--ea-line); color: var(--ea-ink); }
.ea-tbl tbody tr:last-child td { border-bottom: none; }
.ea-empty { text-align: center; color: var(--ea-muted); padding: 28px 16px !important; font-size: 14px; }
.ea-empty-big { padding: 40px 16px !important; }
.ea-empty-ico {
  width: 64px; height: 64px; margin: 0 auto 12px; border-radius: 50%; background: #eef4ff; color: var(--ea-blue);
  display: flex; align-items: center; justify-content: center;
}
.ea-empty-title { margin: 0 0 4px; font-size: 15px; font-weight: 600; color: var(--ea-ink); }
.ea-empty-sub { margin: 0; font-size: 13.5px; color: var(--ea-muted); }
</style>