<template>
<div class="list-page ma-page">

  <!-- Filters -->
  <div class="ma-card">
    <div class="ma-grid">
      <label class="ma-field">
        <span class="ma-lbl">Month</span>
        <input type="month" v-model="month" :max="thisMonth" class="ma-input" @change="load"/>
      </label>
      <label class="ma-field">
        <span class="ma-lbl">Project</span>
        <select v-model="project" class="ma-input" @change="load">
          <option value="">All projects</option>
          <option v-for="p in projectOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
        </select>
      </label>
      <label class="ma-field">
        <span class="ma-lbl">Department</span>
        <select v-model="department" class="ma-input" @change="load">
          <option value="">All departments</option>
          <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
        </select>
      </label>
      <label class="ma-field">
        <span class="ma-lbl">Designation</span>
        <select v-model="designation" class="ma-input" @change="load">
          <option value="">All designations</option>
          <option v-for="d in designations" :key="d" :value="d">{{ d }}</option>
        </select>
      </label>
      <label class="ma-field ma-search">
        <span class="ma-lbl">Search</span>
        <input v-model="search" class="ma-input" placeholder="Name or ID"/>
      </label>
    </div>
    <div class="ma-actions">
      <button type="button" class="ma-btn" :disabled="loading" @click="load">
        <span v-html="icon('refresh',16)"></span> Refresh
      </button>
      <button type="button" class="ma-btn" :disabled="!shown.length" @click="exportCSV">
        <span v-html="icon('download',16)"></span> Export CSV
      </button>
      <button type="button" class="ma-btn" :disabled="!shown.length" @click="exportExcel">
        <span v-html="icon('download',16)"></span> Export Excel
      </button>
      <span class="ma-legend">
        <span class="ma-cell is-present">P</span> Present
        <span class="ma-cell is-absent">A</span> Absent
        <span class="ma-cell is-half">H</span> Half Day
        <span class="ma-cell is-leave">L</span> On Leave
      </span>
    </div>
  </div>

  <!-- Grid -->
  <div class="ma-card ma-table-card">
    <div class="ma-scroll">
      <table class="ma-tbl">
        <thead>
          <tr>
            <th class="ma-sticky ma-c1">ID</th>
            <th class="ma-sticky ma-c2">Employee</th>
            <th v-for="d in dayList" :key="d.n" class="ma-day" :class="{ sun: d.sun }">
              <div>{{ d.n }}</div><div class="ma-dow">{{ d.dow }}</div>
            </th>
            <th class="ma-tot">P</th><th class="ma-tot">A</th><th class="ma-tot">H</th><th class="ma-tot">L</th>
            <th class="ma-tot ma-tot-wide">Days</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading"><td :colspan="dayList.length + 7" class="ma-empty">Loading…</td></tr>
          <tr v-else-if="!shown.length"><td :colspan="dayList.length + 7" class="ma-empty">No employees for this month and filters.</td></tr>
          <tr v-for="r in shown" :key="r.employee">
            <td class="ma-sticky ma-c1">{{ r.id_no || r.employee }}</td>
            <td class="ma-sticky ma-c2" :title="r.designation || ''">{{ r.employee_name }}</td>
            <td v-for="d in dayList" :key="d.n" class="ma-day-cell" :class="{ sun: d.sun }">
              <span v-if="r.marks[d.n]" class="ma-cell" :class="cls(r.marks[d.n])" :title="r.marks[d.n]">{{ letter(r.marks[d.n]) }}</span>
            </td>
            <td class="ma-tot">{{ r.present }}</td>
            <td class="ma-tot">{{ r.absent }}</td>
            <td class="ma-tot">{{ r.half }}</td>
            <td class="ma-tot">{{ r.leave }}</td>
            <td class="ma-tot ma-tot-wide"><strong>{{ r.days_worked }}</strong></td>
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
import { apiGET, apiList, resolveCompany } from "../api/client.js";
import { useProjectOptions } from "../composables/useProjectOptions.js";
import { downloadXlsx } from "../composables/xlsxExport.js";
import { icon } from "../utils/icons.js";

const API = "psd_books.api.employee_attendance.";
const LETTER = { Present: "P", Absent: "A", "Half Day": "H", "On Leave": "L" };
const CLS = { Present: "is-present", Absent: "is-absent", "Half Day": "is-half", "On Leave": "is-leave" };
const DOW = ["S", "M", "T", "W", "T", "F", "S"];

const { toast } = useToast();
const { projects: projectOptions, fetchProjects } = useProjectOptions();

const now = new Date();
const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
const month = ref(thisMonth);
const project = ref("");
const department = ref("");
const designation = ref("");
const search = ref("");
const departments = ref([]);
const designations = ref([]);
const sheet = ref({ days: 0, rows: [] });
const loading = ref(false);

const letter = (s) => LETTER[s] || "";
const cls = (s) => CLS[s] || "";

const dayList = computed(() => {
  const [y, m] = (month.value || thisMonth).split("-").map(Number);
  const n = sheet.value.days || new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => {
    const wd = new Date(y, m - 1, i + 1).getDay();
    return { n: i + 1, dow: DOW[wd], sun: wd === 0 };
  });
});

const shown = computed(() => {
  const s = search.value.trim().toLowerCase();
  if (!s) return sheet.value.rows;
  return sheet.value.rows.filter((r) =>
    (r.employee_name || "").toLowerCase().includes(s) || (r.id_no || "").toLowerCase().includes(s) ||
    (r.employee || "").toLowerCase().includes(s));
});

async function load() {
  if (!month.value) return;
  loading.value = true;
  try {
    sheet.value = (await apiGET(API + "monthly_sheet", {
      month: month.value, project: project.value, department: department.value, designation: designation.value,
    })) || { days: 0, rows: [] };
  } catch (e) {
    sheet.value = { days: 0, rows: [] };
    toast.error("Could not load the monthly sheet: " + e.message);
  } finally {
    loading.value = false;
  }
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

function exportTable() {
  const header = ["ID", "Name", "Designation", ...dayList.value.map((d) => d.n), "Present", "Absent", "Half Day", "On Leave", "Days Worked"];
  const rows = shown.value.map((r) => [
    r.id_no || r.employee, r.employee_name, r.designation || "",
    ...dayList.value.map((d) => letter(r.marks[d.n])),
    r.present, r.absent, r.half, r.leave, r.days_worked,
  ]);
  return { header, rows };
}

function exportCSV() {
  const { header, rows } = exportTable();
  const csv = [header, ...rows].map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url; a.download = `attendance_${month.value}.csv`; a.click();
  URL.revokeObjectURL(url);
}

function exportExcel() {
  const { header, rows } = exportTable();
  downloadXlsx(`attendance_${month.value}.xlsx`, header.map(String), rows);
}

onMounted(() => {
  fetchProjects("");
  loadFilterValues();
  load();
});
</script>

<style scoped>
.ma-page {
  --ma-blue: #1a6ef7; --ma-ink: #0f172a; --ma-text: #334155; --ma-muted: #64748b; --ma-line: #e8edf3;
  display: flex; flex-direction: column; gap: 20px; color: var(--ma-text);
}
.ma-card {
  background: #fff; border: 1px solid var(--ma-line); border-radius: 16px; padding: 16px;
  box-shadow: 0 1px 2px rgba(15,23,42,.03);
}
.ma-table-card { padding: 0; overflow: hidden; }
.ma-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
.ma-field { display: flex; flex-direction: column; gap: 6px; }
.ma-lbl { font-size: 13px; color: var(--ma-muted); font-weight: 500; }
.ma-input {
  height: 38px; padding: 0 12px; border: 1px solid var(--ma-line); border-radius: 10px; background: #fff;
  font: inherit; font-size: 13.5px; color: var(--ma-ink); min-width: 0;
}
.ma-input:focus { outline: none; border-color: var(--ma-blue); box-shadow: 0 0 0 3px rgba(26,110,247,.12); }
.ma-actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; align-items: center; }
.ma-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 38px; padding: 0 16px;
  border-radius: 10px; border: 1px solid var(--ma-line); background: #fff; color: var(--ma-ink);
  font: inherit; font-size: 13.5px; font-weight: 500; cursor: pointer; white-space: nowrap;
}
.ma-btn > span { display: inline-flex; }
.ma-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
.ma-btn:disabled { opacity: .5; cursor: not-allowed; }
.ma-legend { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--ma-muted); flex-wrap: wrap; }
.ma-legend .ma-cell { margin-left: 8px; }
.ma-scroll { overflow: auto; max-height: calc(100vh - 360px); min-height: 200px; }
.ma-tbl { border-collapse: separate; border-spacing: 0; font-size: 13px; }
.ma-tbl th, .ma-tbl td { border-bottom: 1px solid var(--ma-line); border-right: 1px solid #f1f5f9; }
.ma-tbl thead th {
  position: sticky; top: 0; z-index: 2; background: #f8fafc; color: var(--ma-muted); font-weight: 500;
  padding: 6px 0; text-align: center; white-space: nowrap;
}
.ma-dow { font-size: 11px; opacity: .8; }
.ma-day, .ma-day-cell { min-width: 30px; width: 30px; text-align: center; }
.ma-day-cell { height: 38px; padding: 0; }
.sun { background: #fff7ed; }
.ma-tbl thead th.sun { background: #ffedd5; }
.ma-sticky { position: sticky; background: #fff; z-index: 1; text-align: left !important; padding: 0 12px !important; white-space: nowrap; }
.ma-tbl thead th.ma-sticky { z-index: 3; background: #f8fafc; }
.ma-c1 { left: 0; min-width: 90px; max-width: 90px; overflow: hidden; text-overflow: ellipsis; }
.ma-c2 { left: 90px; min-width: 190px; max-width: 190px; overflow: hidden; text-overflow: ellipsis; box-shadow: 2px 0 0 var(--ma-line); font-weight: 500; color: var(--ma-ink); }
.ma-tot { min-width: 38px; text-align: center; padding: 0 6px; background: #f8fafc; }
.ma-tot-wide { min-width: 56px; }
.ma-cell {
  display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 6px;
  font-size: 12px; font-weight: 700; background: #f1f5f9; color: #64748b;
}
.is-present { background: #dcfce7; color: #15803d; }
.is-absent { background: #fee2e2; color: #b91c1c; }
.is-half { background: #fef3c7; color: #b45309; }
.is-leave { background: #dbeafe; color: #1d4ed8; }
.ma-empty { text-align: center; padding: 36px 16px !important; color: var(--ma-muted); font-size: 14px; }
</style>