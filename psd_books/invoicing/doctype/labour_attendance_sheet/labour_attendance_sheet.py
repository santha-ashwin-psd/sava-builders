"""Labour Attendance Sheet (Sava Phase 2, Labour Contract > Attendance). Follows the client's paper "Weekly Wages Payment Sheet".

One sheet per week per project. The week runs Saturday to Friday (any date can be given; it is moved to the Saturday).
- Project: required on every sheet and fixed once saved (a sheet saved before this field existed may be given its project once, while it is
  still editable). Only one non-cancelled sheet per week per project.
- Lines: every Active Labour Worker (Labour Contract > Workers) whose Project is the sheet's project. A worker with no project is on no
  sheet. A new worker added mid-week joins a Draft / Sent back sheet the next time it is opened or saved.
- A worker moved to another project keeps the days already ticked on the old project's sheet; those days are fixed (can't be ticked or
  removed there) and the worker is listed on the new project's sheet. A day already ticked for the worker on another sheet of the
  same week can't be ticked again (the screen greys it out; the server blocks it too). The line field `employee` links to the Labour Worker. The grade starts from the worker's
  Skilled (SK) / Unskilled (C); area of work and SHA are carried from the worker's line on the latest earlier sheet; the rate comes from the worker's Rate per Day (the earlier sheet's rate when the worker has none).
  The user can edit them. Day ticks and OT hours are never copied. With no earlier line: rate 0, SHA 125.
- Ticks only on the current day: anyone who may edit the sheet can tick or untick only today's box (a past or future day is closed);
  a Director or the Administrator user can change any day. A saved tick of an earlier day therefore stays as saved.
- Per line: Days = ticks; OT amount = OT hours x rate / 8 (2 decimals); Total = days x rate + OT amount - SHA, rounded to the
  whole shilling (half up). A worker with no days and no OT gets Total 0 (no SHA is deducted).
- Status: Draft -> Pending approval -> Approved -> Submitted. A Director approves or sends it back (Sent back, editable again).
  Approved is locked; Submitted is final. Statuses are set only through the workflow (doc.flags.las_workflow).
- Blocked on send and approve: nobody has a day or OT; a paid worker has no rate; a total below zero.
- Cancel (Director only, reason required): a Sent back, Approved or Submitted sheet becomes Cancelled (locked, kept as a record,
  left out of the wages reports). A Pending sheet is sent back instead.
- Amend: a Cancelled sheet is copied into a new Draft for the same week (amends_sheet); one amendment per cancelled sheet.
  Cancelled sheets are ignored by the one-sheet-per-week check and by the values carried from the earlier sheet.
- Delete only while the sheet was never sent for approval, or when it is Cancelled and has not been amended.
"""
import datetime
from decimal import ROUND_HALF_UP, Decimal

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt

DOCTYPE = "Labour Attendance Sheet"
DRAFT, PENDING, APPROVED, SUBMITTED, SENT_BACK, CANCELLED = "Draft", "Pending approval", "Approved", "Submitted", "Sent back", "Cancelled"
SENDABLE = (DRAFT, SENT_BACK)
CANCELLABLE = (SENT_BACK, APPROVED, SUBMITTED)
LOCKED = (PENDING, APPROVED, SUBMITTED, CANCELLED)
APPROVER_ROLE = "Director"
DAYS = ("d_sat", "d_sun", "d_mon", "d_tue", "d_wed", "d_thu", "d_fri")
INPUT_KEYS = ("grade", "area_of_work") + DAYS + ("rate", "ot_hours", "sha", "sha_pct", "nssf", "nssf_pct")
CARRY_KEYS = ("area_of_work", "rate", "sha", "sha_pct", "nssf", "nssf_pct")   # OT hours are never carried from the earlier sheet
LINE_KEYS = ("employee", "employee_name", "id_no") + INPUT_KEYS
DEFAULT_GRADE, DEFAULT_SHA = "C", 125
DEFAULT_NSSF_PCT = 0.06   # % of the gross wage
GRADE_OF_SKILL = {"Skilled": "SK", "Unskilled": "C"}   # Labour Worker.skill -> stored grade
DAY_LABEL = {"d_sat": "Sat", "d_sun": "Sun", "d_mon": "Mon", "d_tue": "Tue", "d_wed": "Wed", "d_thu": "Thu", "d_fri": "Fri"}


# ---- pure helpers (no database) ----
def saturday_of(d):
	"""The Saturday of the Saturday-to-Friday week holding date d (date or YYYY-MM-DD string)."""
	d = d if isinstance(d, datetime.date) else datetime.date.fromisoformat(str(d)[:10])
	return d - datetime.timedelta(days=(d.weekday() - 5) % 7)


def friday_of(d):
	return saturday_of(d) + datetime.timedelta(days=6)


def _half_up(x, places=0):
	return Decimal(repr(float(x))).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)


def days_of(line):
	return sum(1 for k in DAYS if flt(line.get(k)))


def deduction(line, key, gross):
	"""SHA or NSSF of a line: the % of the gross wage when a % is given, else the amount typed."""
	pct = flt(line.get(key + "_pct"))
	return float(_half_up(gross * pct / 100, 2)) if pct else flt(line.get(key))


def figures(line):
	"""Days, OT amount, SHA, NSSF and Total of one line (dict or row). Gross = days x rate + OT amount."""
	days, rate = days_of(line), flt(line.get("rate"))
	ot_amount = float(_half_up(flt(line.get("ot_hours")) * rate / 8, 2))
	gross = days * rate + ot_amount
	sha, nssf = deduction(line, "sha", gross), deduction(line, "nssf", gross)
	total = 0 if (days == 0 and ot_amount == 0) else int(_half_up(gross - sha - nssf))
	return {"days": days, "ot_amount": ot_amount, "sha": sha, "nssf": nssf, "total": total}


def _label(line):
	return line.get("employee_name") or line.get("employee")


def line_errors(lines):
	out = []
	for ln in lines:
		for key, name in (("rate", _("Rate per day")), ("ot_hours", _("OT hours")), ("sha", _("SHA")), ("nssf", _("NSSF"))):
			if flt(ln.get(key)) < 0:
				out.append(_("{0} can't be negative for {1}.").format(name, _label(ln)))
		for key, name in (("sha_pct", _("SHA %")), ("nssf_pct", _("NSSF %"))):
			if not 0 <= flt(ln.get(key)) <= 100:
				out.append(_("{0} must be between 0 and 100 for {1}.").format(name, _label(ln)))
	return out


def blockers(lines):
	"""What stops this sheet being sent or approved. lines: dicts with the input keys and totals."""
	out = []
	paid = [ln for ln in lines if days_of(ln) > 0 or flt(ln.get("ot_hours")) > 0]
	if not paid:
		out.append(_("Tick attendance for at least one worker."))
	for ln in paid:
		if flt(ln.get("rate")) <= 0:
			out.append(_("Rate per day is missing for {0}.").format(_label(ln)))
		elif figures(ln)["total"] < 0:
			out.append(_("The total for {0} is below zero: SHA and NSSF are more than the wage.").format(_label(ln)))
	return out + line_errors(lines)


def check_project(project, is_new, saved_project):
	"""The sheet needs a project. A saved sheet keeps its project; an older sheet saved without one may be given one.
	Returns the project without surrounding spaces."""
	project = (project or "").strip()
	if not project:
		frappe.throw(_("Project is required"))
	if not is_new and saved_project and project != saved_project:
		frappe.throw(_("The project of a saved wages sheet can't be changed."))
	return project


def new_ticks_blocked(lines, saved_days, eligible):
	"""Messages for lines of workers who are not on this sheet's project (or no longer Active) whose ticked days differ from
	the saved sheet: those days are fixed. lines: dicts; saved_days: {worker: set of day keys saved}; eligible: workers listed for the project."""
	out = []
	for ln in lines:
		w = ln.get("employee")
		if w in eligible:
			continue
		if {k for k in DAYS if flt(ln.get(k))} != set(saved_days.get(w, ())):
			out.append(_("{0} is not on this sheet's project, so the days ticked here can't be changed.").format(_label(ln)))
	return out


def day_clashes(lines, others):
	"""Messages for a worker day ticked here and also on another sheet of the same week.
	others: rows of the other sheets: {"parent", "employee", d_sat .. d_fri}."""
	out = []
	for ln in lines:
		for o in others:
			if o.get("employee") != ln.get("employee"):
				continue
			days = [DAY_LABEL[k] for k in DAYS if flt(ln.get(k)) and flt(o.get(k))]
			if days:
				out.append(_("{0} is already ticked on sheet {1} for {2}.").format(_label(ln), o.get("parent"), ", ".join(days)))
	return out


def today_key(week_start, today):
	"""Day key (d_sat .. d_fri) of today in the Saturday-to-Friday week, or None when today is outside that week."""
	ws = saturday_of(week_start)
	today = today if isinstance(today, datetime.date) else datetime.date.fromisoformat(str(today)[:10])
	i = (today - ws).days
	return DAYS[i] if 0 <= i < 7 else None


def open_day_keys(week_start, today, user, roles):
	"""Day keys this user may tick or untick: every day for a Director or the Administrator, else only today."""
	if can_edit_any_day(user, roles):
		return list(DAYS)
	k = today_key(week_start, today)
	return [k] if k else []


def can_edit_any_day(user, roles):
	"""Only a Director or the Administrator user may tick a day other than today."""
	return user == "Administrator" or APPROVER_ROLE in roles


def tick_changes_outside(lines, saved, open_keys):
	"""Messages for a day not in open_keys whose tick differs from the saved sheet (nothing saved = no ticks).
	lines: dicts; saved: {worker: set of day keys saved as ticked}. A saved worker missing from lines counts as no ticks."""
	by_worker = {ln.get("employee"): ln for ln in lines}
	out = []
	for w in list(by_worker) + [x for x in saved if x not in by_worker]:
		ln = by_worker.get(w) or {"employee": w}
		for k in DAYS:
			if k not in open_keys and bool(flt(ln.get(k))) != (k in saved.get(w, ())):
				out.append(_("{0}: {1} can't be changed today. Only the current day can be ticked; a Director or the Administrator can change any day.").format(_label(ln), DAY_LABEL[k]))
	return out


def fill_names(rows, info):
	"""Give lines with no worker name / ID No. the ones from the worker master. info: {worker: {worker_name, id_no}}."""
	for r in rows:
		w = info.get(r.get("employee"))
		if not w:
			continue
		if not r.get("employee_name"):
			r["employee_name"] = w.get("worker_name")
		if not r.get("id_no"):
			r["id_no"] = w.get("id_no") or ""
	return rows


def merge_lines(saved, baseline):
	"""Rows for the sheet: one per Active worker (baseline) carrying the saved values, plus a saved line of a worker
	who is no longer Active only if it has days ticked. Sorted by worker name."""
	saved_by = {s.get("employee"): s for s in saved}
	out = []
	for b in baseline:
		row = dict(b)
		s = saved_by.get(b["employee"])
		if s:
			for k in INPUT_KEYS:
				row[k] = s.get(k)
		out.append(row)
	active = {b["employee"] for b in baseline}
	out += [{k: s.get(k) for k in LINE_KEYS} for s in saved if s.get("employee") not in active and days_of(s) > 0]
	out.sort(key=lambda r: (r.get("employee_name") or "").lower())
	return out


def check_edit(doc, before_status):
	if doc.flags.get("las_workflow"):
		return
	if doc.is_new():
		if doc.status not in (None, "", DRAFT):
			frappe.throw(_("A new sheet starts as Draft"))
		doc.status = DRAFT
		return
	if before_status in LOCKED:
		hint = {PENDING: _("A Director can send it back."), SUBMITTED: _("A submitted sheet is final."), CANCELLED: _("Amend it to make a new sheet.")}.get(before_status, "")
		frappe.throw(_("{0} is {1} and can't be edited. {2}").format(doc.name, before_status, hint))
	if doc.status != before_status:
		frappe.throw(_("Status {0} is set by the approval flow, not by editing.").format(doc.status))


def send_for_approval(doc, problems, user):
	if doc.status not in SENDABLE:
		frappe.throw(_("{0} is {1}. Only a Draft or Sent back sheet can be sent for approval.").format(doc.name, doc.status))
	if problems:
		frappe.throw("<br>".join(problems))
	doc.status = PENDING
	doc.raised_by = user
	doc.rejection_reason = None
	doc.flags.las_workflow = True


def approve(doc, problems, user, roles, now):
	if doc.status != PENDING:
		frappe.throw(_("{0} is {1}. Only a sheet pending approval can be approved.").format(doc.name, doc.status))
	if APPROVER_ROLE not in roles:
		frappe.throw(_("Only a Director can approve a Labour Attendance Sheet."))
	if problems:
		frappe.throw("<br>".join(problems))
	doc.status = APPROVED
	doc.approved_by = user
	doc.approved_on = now
	doc.flags.las_workflow = True


def send_back(doc, user, roles, reason):
	reason = (reason or "").strip()
	if doc.status != PENDING:
		frappe.throw(_("{0} is {1}. Only a sheet pending approval can be sent back.").format(doc.name, doc.status))
	if APPROVER_ROLE not in roles:
		frappe.throw(_("Only a Director can send a Labour Attendance Sheet back."))
	if not reason:
		frappe.throw(_("Give a reason for sending the sheet back."))
	doc.status = SENT_BACK
	doc.rejection_reason = reason
	doc.flags.las_workflow = True


def submit(doc, user, now):
	if doc.status != APPROVED:
		frappe.throw(_("{0} is {1}. Only an approved sheet can be submitted.").format(doc.name, doc.status))
	doc.status = SUBMITTED
	doc.submitted_by = user
	doc.submitted_on = now
	doc.flags.las_workflow = True


def cancel(doc, user, roles, reason, now):
	reason = (reason or "").strip()
	if doc.status not in CANCELLABLE:
		frappe.throw(_("{0} is {1}. Only a Sent back, Approved or Submitted sheet can be cancelled. A sheet pending approval can be sent back.").format(doc.name, doc.status))
	if APPROVER_ROLE not in roles:
		frappe.throw(_("Only a Director can cancel a Labour Attendance Sheet."))
	if not reason:
		frappe.throw(_("Give a reason for cancelling the sheet."))
	doc.status = CANCELLED
	doc.cancelled_by = user
	doc.cancelled_on = now
	doc.cancel_reason = reason
	doc.flags.las_workflow = True


def check_amend(doc, existing_amendment=None):
	"""A Cancelled sheet that has no amendment yet can be amended."""
	if doc.status != CANCELLED:
		frappe.throw(_("{0} is {1}. Only a cancelled sheet can be amended.").format(doc.name, doc.status))
	if existing_amendment:
		frappe.throw(_("{0} was already amended as {1}.").format(doc.name, existing_amendment))


def amended_values(doc):
	"""Values of the new Draft that amends a Cancelled sheet: same week, project and company, every line copied."""
	return {"doctype": DOCTYPE, "company": doc.get("company"), "project": doc.get("project"), "week_start": doc.week_start, "amends_sheet": doc.name, "lines": line_dicts(doc)}


def can_delete(status, raised_by, amendment=None):
	"""Delete rule (on_trash): never sent for approval, or Cancelled and not amended."""
	if status == CANCELLED:
		return not amendment
	return status == DRAFT and not raised_by


# ---- database helpers ----
def active_workers(company, project):
	"""Active workers of one project. A worker with no project is on no sheet."""
	kw = {"filters": {"status": "Active", "project": project}, "fields": ["name", "worker_name", "id_no", "skill", "rate"], "order_by": "worker_name asc", "limit_page_length": 0}
	if company:
		kw["or_filters"] = [["company", "=", company], ["company", "is", "not set"]]
	return frappe.get_all("Labour Worker", **kw)


def previous_values(week_start, company):
	"""{worker: carried values} from the latest earlier week that has a sheet (any project; Cancelled sheets ignored)."""
	co = " and s2.company = %(co)s" if company else ""
	co_main = " and s.company = %(co)s" if company else ""
	rows = frappe.db.sql(
		"select l.employee, l.grade, l.area_of_work, l.rate, l.sha, l.sha_pct, l.nssf, l.nssf_pct from `tabLabour Attendance Line` l"
		" join `tabLabour Attendance Sheet` s on s.name = l.parent where s.status != 'Cancelled'" + co_main
		+ " and s.week_start = (select max(s2.week_start) from `tabLabour Attendance Sheet` s2"
		" where s2.week_start < %(ws)s and s2.status != 'Cancelled'" + co + ")",
		{"ws": week_start, "co": company}, as_dict=True)
	return {r["employee"]: r for r in rows}


def baseline_rows(week_start, company, project):
	"""One row per Active worker of the project with no days ticked; grade from the worker's Skilled / Unskilled, area and SHA carried from the earlier sheet; rate from the worker's Rate per Day (the earlier sheet's rate when the worker has none). OT hours start at 0 (never carried)."""
	prev = previous_values(week_start, company)
	rows = []
	for e in active_workers(company, project):
		p = prev.get(e["name"])
		row = {"employee": e["name"], "employee_name": e.get("worker_name"), "id_no": e.get("id_no") or "",
			"grade": GRADE_OF_SKILL.get(e.get("skill")) or DEFAULT_GRADE, "area_of_work": (p and p.get("area_of_work")) or "",
			"rate": flt(e.get("rate")) or (flt(p.get("rate")) if p else 0), "ot_hours": 0,
			"sha": flt(p.get("sha")) if p else DEFAULT_SHA, "sha_pct": flt(p.get("sha_pct")) if p else 0,
			"nssf": flt(p.get("nssf")) if p else 0,
			"nssf_pct": flt(p.get("nssf_pct")) if p and (p.get("nssf") or p.get("nssf_pct")) else DEFAULT_NSSF_PCT}
		row.update({k: 0 for k in DAYS})
		rows.append(row)
	return rows


def amendment_of(name):
	"""The sheet that amends this one, or None."""
	return frappe.db.get_value(DOCTYPE, {"amends_sheet": name}, "name") or None


def line_dicts(doc):
	return [{k: ln.get(k) for k in LINE_KEYS} for ln in doc.get("lines") or []]


def worker_info(employees):
	"""{worker: {name, worker_name, id_no}} from the Labour Worker master."""
	employees = [e for e in set(employees) if e]
	if not employees:
		return {}
	return {w["name"]: w for w in frappe.get_all("Labour Worker", filters={"name": ["in", employees]}, fields=["name", "worker_name", "id_no"], limit_page_length=0)}


def saved_days(sheet):
	"""{worker: set of day keys ticked} on a saved sheet (empty for a sheet that is not saved)."""
	if not sheet:
		return {}
	rows = frappe.db.sql("select employee, " + ", ".join(DAYS) + " from `tabLabour Attendance Line` where parent = %s", sheet, as_dict=True)
	return {r["employee"]: {k for k in DAYS if flt(r.get(k))} for r in rows}


def taken_days(week_start, sheet, employees):
	"""{worker: {day key: other sheet}} for days already ticked on another non-cancelled sheet of the same week."""
	if not employees:
		return {}
	rows = frappe.db.sql(
		"select l.parent, l.employee, " + ", ".join("l." + k for k in DAYS) + " from `tabLabour Attendance Line` l"
		" join `tabLabour Attendance Sheet` s on s.name = l.parent where s.week_start = %s and s.status != %s and s.name != %s"
		" and l.employee in %s order by s.name", (saturday_of(week_start), CANCELLED, sheet or "", tuple(employees)), as_dict=True)
	out = {}
	for r in rows:
		for k in DAYS:
			if flt(r.get(k)):
				out.setdefault(r["employee"], {}).setdefault(k, r["parent"])
	return out


def clash_problems(doc):
	"""Days of this sheet that are also ticked on another non-cancelled sheet of the same week."""
	ws = saturday_of(doc.week_start)
	lines = [ln for ln in line_dicts(doc) if days_of(ln) > 0]
	if not lines:
		return []
	others = frappe.db.sql(
		"select l.parent, l.employee, " + ", ".join("l." + k for k in DAYS) + " from `tabLabour Attendance Line` l"
		" join `tabLabour Attendance Sheet` s on s.name = l.parent where s.week_start = %s and s.status != %s and s.name != %s"
		" and l.employee in %s", (ws, CANCELLED, doc.name or "", tuple({ln["employee"] for ln in lines})), as_dict=True)
	return day_clashes(lines, others)


def sync_lines(doc, baseline=None):
	"""Rebuild the lines from the Active workers of the sheet's project, keeping what is already entered, and recompute every line."""
	if baseline is None:
		baseline = baseline_rows(doc.week_start, doc.get("company"), doc.get("project"))
	merged = merge_lines(line_dicts(doc), baseline)
	missing = [r["employee"] for r in merged if not r.get("employee_name")]
	if missing:   # a kept line of a worker who left the project's list has no name stored yet
		fill_names(merged, worker_info(missing))
		merged.sort(key=lambda r: (r.get("employee_name") or "").lower())
	doc.set("lines", [])
	total = 0
	for r in merged:
		r.update(figures(r))
		total += r["total"]
		doc.append("lines", r)
	doc.total_amount = total


def current_blockers(doc):
	"""Blockers from fresh lines (workers refreshed; entries kept)."""
	sync_lines(doc)
	return blockers(line_dicts(doc)) + clash_problems(doc)


class LabourAttendanceSheet(Document):
	def autoname(self):
		# Plain sequential number (01, 02, ...) with no prefix, counter kept per doctype, same as the Material Request number.
		from psd_books.utils.naming import next_plain_name
		self.name = next_plain_name(self.doctype, reuse_deleted=True)

	def before_validate(self):
		if not self.get("company"):
			from psd_books.utils.tenancy import _is_bypass, get_user_company
			if not _is_bypass(frappe.session.user):
				self.company = get_user_company(frappe.session.user) or ""

	def validate(self):
		before = None if self.is_new() else frappe.db.get_value(DOCTYPE, self.name, "status")
		check_edit(self, before)
		if self.flags.get("las_workflow"):
			return
		if not self.week_start:
			frappe.throw(_("Pick a date in the week"))
		ws = saturday_of(self.week_start)
		self.week_start, self.week_end = ws, friday_of(ws)
		saved_project = None if self.is_new() else frappe.db.get_value(DOCTYPE, self.name, "project")
		self.project = check_project(self.get("project"), self.is_new(), saved_project)
		filters = {"week_start": ws, "project": self.project, "name": ["!=", self.name or ""], "status": ["!=", CANCELLED]}
		if self.get("company"):
			filters["company"] = self.company
		dup = frappe.get_all(DOCTYPE, filters=filters, pluck="name")
		if dup:
			frappe.throw(_("There is already a sheet {0} for this project for the week starting {1}.").format(dup[0], ws))
		open_keys = open_day_keys(ws, frappe.utils.getdate(), frappe.session.user, frappe.get_roles())
		if len(open_keys) < 7:
			closed = tick_changes_outside(line_dicts(self), {} if self.is_new() else saved_days(self.name), open_keys)
			if closed:
				frappe.throw("<br>".join(closed))
		baseline = baseline_rows(ws, self.get("company"), self.project)
		before_sheet = self.name if not self.is_new() else self.get("amends_sheet")
		blocked = new_ticks_blocked(line_dicts(self), saved_days(before_sheet), {b["employee"] for b in baseline})
		if blocked:
			frappe.throw("<br>".join(blocked))
		sync_lines(self, baseline)
		errs = line_errors(line_dicts(self)) + clash_problems(self)
		if errs:
			frappe.throw("<br>".join(errs))

	def on_trash(self):
		amendment = amendment_of(self.name) if self.status == CANCELLED else None
		if not can_delete(self.status, self.raised_by, amendment):
			if amendment:
				frappe.throw(_("Delete is blocked. {0} was already amended as {1}.").format(self.name, amendment))
			frappe.throw(_("Delete is blocked. A sheet that was sent for approval can't be deleted. Cancel it first, then delete the cancelled sheet."))