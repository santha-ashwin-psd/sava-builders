"""Employee Attendance tool API (Sava): mark Present / Absent / Half Day / On Leave for many employees on one date.

Endpoints
- get_employees(date, project=None, department=None, designation=None) (GET): Active employees of the caller's company,
  each with `marked` = {name, status} when already marked on that date, else None
- mark_attendance(date, status, employees) (POST): employees is a list of Employee ids; creates one Employee Attendance
  per employee that is not yet marked on that date. Returns {created, skipped: [{employee, reason}]}
- marked_list(date, project=None) (GET): the records of that date
- update_status(name, status) (POST): change the status of one existing record
- monthly_sheet(month, project=None, department=None, designation=None) (GET): one row per employee for the month
  (month is YYYY-MM): marks {day number: status}, counts of Present / Absent / Half Day / On Leave and days_worked
  (Present + half of Half Day). Rows are the Active employees in scope plus anyone with a record in the month.

Who may use it: Books Admin, Director, Purchase Manager and the Admin job role (all employees); a Site Engineer only for
employees whose project the user manages (Project.project_manager) or is assigned to (own Employee record's project).
Records are saved with ignore_permissions after these checks (a Director may hold no Frappe role permission).
"""
import frappe
from frappe import _
from frappe.utils import get_last_day, getdate

DOCTYPE = "Employee Attendance"
STATUSES = ("Present", "Absent", "Half Day", "On Leave")
FULL_ROLES = frozenset({"Purchase Manager", "Admin", "Director"})
FIELDS = ["name", "employee", "employee_name", "attendance_date", "status", "project", "marked_by"]


def _company():
	from psd_books.api.admin import _resolve_company_for
	return _resolve_company_for(frappe.session.user) or ""


def _scope(user=None):
	"""None = every employee of the company; else the set of projects this user may mark."""
	from psd_books.utils.access import _membership
	user = user or frappe.session.user
	if _membership(user)["admin"] or FULL_ROLES & set(frappe.get_roles(user)):
		return None
	projects = set(frappe.get_all("Project", filters={"project_manager": user}, pluck="name"))
	own = frappe.db.get_value("Employee", {"user": user}, "project")
	if own:
		projects.add(own)
	return projects


def _check_status(status):
	if status not in STATUSES:
		frappe.throw(_("Status must be one of: {0}").format(", ".join(STATUSES)))


def _check_date(date):
	if not date:
		frappe.throw(_("Select the date"))
	return getdate(date)


def _allowed(project, scope):
	return scope is None or (project and project in scope)


@frappe.whitelist(allow_guest=False, methods=["GET"])
def get_employees(date, project=None, department=None, designation=None):
	from psd_books.utils.access import assert_can
	assert_can(DOCTYPE, "read")
	date = _check_date(date)
	scope = _scope()
	filters = {"status": "Active"}
	company = _company()
	if company:
		filters["company"] = company
	if project:
		filters["project"] = project
	if department:
		filters["department"] = department
	if designation:
		filters["designation"] = designation
	if scope is not None:
		if not scope:
			return []
		if project and project not in scope:
			return []
		if not project:
			filters["project"] = ["in", list(scope)]
	rows = frappe.get_all("Employee", filters=filters, order_by="employee_name asc", limit_page_length=0,
		fields=["name", "employee_name", "designation", "department", "project", "id_no"])
	marked = {r.employee: {"name": r.name, "status": r.status} for r in frappe.get_all(
		DOCTYPE, filters={"attendance_date": date, "employee": ["in", [r.name for r in rows] or [""]]},
		fields=["name", "employee", "status"])}
	for r in rows:
		r["marked"] = marked.get(r["name"])
	return rows


@frappe.whitelist(allow_guest=False, methods=["POST"])
def mark_attendance(date, status, employees):
	from psd_books.utils.access import assert_can
	assert_can(DOCTYPE, "write")
	date = _check_date(date)
	_check_status(status)
	ids = [str(e).strip() for e in (frappe.parse_json(employees) or []) if str(e).strip()]
	if not ids:
		frappe.throw(_("Select at least one employee"))
	scope = _scope()
	company = _company()
	created, skipped = [], []
	for emp in dict.fromkeys(ids):
		row = frappe.db.get_value("Employee", emp, ["status", "project", "company"], as_dict=True)
		if not row:
			skipped.append({"employee": emp, "reason": _("Employee not found")})
		elif company and row.company and row.company != company:
			skipped.append({"employee": emp, "reason": _("Employee not found")})
		elif not _allowed(row.project, scope):
			skipped.append({"employee": emp, "reason": _("Not on a project you manage")})
		elif row.status != "Active":
			skipped.append({"employee": emp, "reason": _("Employee is not Active")})
		elif frappe.db.exists(DOCTYPE, {"employee": emp, "attendance_date": date}):
			skipped.append({"employee": emp, "reason": _("Already marked")})
		else:
			doc = frappe.get_doc({"doctype": DOCTYPE, "employee": emp, "attendance_date": date, "status": status})
			doc.insert(ignore_permissions=True)
			created.append(doc.name)
	return {"created": len(created), "skipped": skipped}


@frappe.whitelist(allow_guest=False, methods=["GET"])
def marked_list(date, project=None):
	from psd_books.utils.access import assert_can
	assert_can(DOCTYPE, "read")
	date = _check_date(date)
	scope = _scope()
	filters = {"attendance_date": date}
	company = _company()
	if company:
		filters["company"] = company
	if project:
		filters["project"] = project
	if scope is not None:
		if not scope or (project and project not in scope):
			return []
		if not project:
			filters["project"] = ["in", list(scope)]
	return frappe.get_all(DOCTYPE, filters=filters, fields=FIELDS, order_by="employee_name asc", limit_page_length=0)


@frappe.whitelist(allow_guest=False, methods=["POST"])
def update_status(name, status):
	from psd_books.utils.access import assert_can
	assert_can(DOCTYPE, "write")
	_check_status(status)
	if not name or not frappe.db.exists(DOCTYPE, name):
		frappe.throw(_("Attendance record {0} not found").format(name), frappe.DoesNotExistError)
	doc = frappe.get_doc(DOCTYPE, name)
	company = _company()
	if company and doc.company and doc.company != company:
		frappe.throw(_("You don't have access to that company."), frappe.PermissionError)
	if not _allowed(doc.project, _scope()):
		frappe.throw(_("You can only change attendance of employees on a project you manage."), frappe.PermissionError)
	doc.status = status
	doc.save(ignore_permissions=True)
	return {"name": doc.name, "status": doc.status}


def _month_bounds(month):
	month = (month or "").strip()
	if not month:
		frappe.throw(_("Select the month"))
	try:
		first = getdate(month + "-01" if len(month) == 7 else month).replace(day=1)
	except Exception:
		frappe.throw(_("Month must look like 2026-12"))
	return first, get_last_day(first)


@frappe.whitelist(allow_guest=False, methods=["GET"])
def monthly_sheet(month, project=None, department=None, designation=None):
	from psd_books.utils.access import assert_can
	assert_can(DOCTYPE, "read")
	first, last = _month_bounds(month)
	scope = _scope()
	company = _company()
	out = {"month": first.strftime("%Y-%m"), "month_start": str(first), "month_end": str(last), "days": last.day, "rows": []}
	if scope is not None and (not scope or (project and project not in scope)):
		return out
	emp_filters = {}
	if company:
		emp_filters["company"] = company
	if project:
		emp_filters["project"] = project
	elif scope is not None:
		emp_filters["project"] = ["in", list(scope)]
	if department:
		emp_filters["department"] = department
	if designation:
		emp_filters["designation"] = designation
	emp_fields = ["name", "employee_name", "id_no", "designation", "department", "project", "status"]
	emps = {e.name: e for e in frappe.get_all("Employee", filters=emp_filters, fields=emp_fields, limit_page_length=0)}
	rec_filters = {"attendance_date": ["between", [first, last]], "employee": ["in", list(emps) or [""]]}
	records = frappe.get_all(DOCTYPE, filters=rec_filters, fields=["employee", "attendance_date", "status"], limit_page_length=0)
	marks = {}
	for r in records:
		marks.setdefault(r.employee, {})[getdate(r.attendance_date).day] = r.status
	rows = []
	for e in emps.values():
		m = marks.get(e.name, {})
		if e.status != "Active" and not m:
			continue
		vals = list(m.values())
		present, half = vals.count("Present"), vals.count("Half Day")
		rows.append({"employee": e.name, "employee_name": e.employee_name, "id_no": e.id_no, "designation": e.designation,
			"department": e.department, "project": e.project, "marks": m, "present": present, "absent": vals.count("Absent"),
			"half": half, "leave": vals.count("On Leave"), "days_worked": present + half * 0.5})
	rows.sort(key=lambda r: (r["employee_name"] or "").lower())
	out["rows"] = rows
	return out