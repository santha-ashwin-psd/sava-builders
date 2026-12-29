"""A20 live check: Employee Attendance (the Attendance tool and the Monthly Attendance grid).

Put this file in the app folder (next to a17_check.py), then from ~/sava-bench:

	bench --site sava backup
	bench --site sava execute psd_books.a20_check.run

It calls the API functions in api/employee_attendance.py (the same functions the two screens call) and prints OK or FAILED
for each check. It needs two Open projects in the company the Administrator resolves to (any two; their codes are printed).

Scenarios:
	A  doctype    one record per employee per date; bad status, future date, inactive employee, duplicate are refused
	B  get        get_employees filters (project, department, designation) and shows who is already marked
	C  mark       mark_attendance creates records, skips already marked / unknown / inactive, refuses bad input
	D  marked     marked_list and update_status
	E  monthly    monthly_sheet marks per day, P / A / H / L counts, days worked, inactive employee left out
	F  scope      a Site Engineer works only on their own project's employees; a Purchase Manager on all

Test data: 5 employees named "ATTCHK ..." (department "ATTCHK Dept") and their attendance records in November 2026.
The check deletes those employees and records when it ends (even after a failure). It leaves two test users
(a20-site-engineer@ and a20-purchase-manager@example.invalid); psd_books.cleanup_test_users removes them.
Safe to run again.
"""
import json

import frappe
from frappe.utils import add_days, nowdate

from psd_books import a9_check as A
from psd_books.api import admin as ADM
from psd_books.api import employee_attendance as EA

ok, fail, check = A.ok, A.fail, A.check

DEPT = "ATTCHK Dept"
DESIG = "ATTCHK Role"
SE_USER = "a20-site-engineer@example.invalid"
PM_USER = "a20-purchase-manager@example.invalid"
D1, D2, D3 = "2026-11-02", "2026-11-03", "2026-11-04"
MONTH = "2026-11"


def _names(rows, key="employee_name"):
	return {r[key] for r in rows}


def _user(email, role, modules):
	if not frappe.db.exists("User", email):
		frappe.get_doc({"doctype": "User", "email": email, "first_name": email.split("@")[0], "enabled": 1,
			"user_type": "System User", "send_welcome_email": 0}).insert(ignore_permissions=True)
	company = EA._company()
	flags = {f: 1 if f.removeprefix("mod_") in modules else 0 for f in ADM.MODULE_FIELDS}
	member = frappe.db.get_value("Books Company Member", {"user": email}, ["name", "company"], as_dict=True)
	if member and member.company != company:
		frappe.throw("%s already belongs to %s" % (email, member.company))
	if member:
		frappe.db.set_value("Books Company Member", member.name, {"books_role": "Books Manager", **flags})
	else:
		frappe.get_doc({"doctype": "Books Company Member", "user": email, "company": company,
			"books_role": "Books Manager", **flags}).insert(ignore_permissions=True)
	doc = frappe.get_doc("User", email)
	ADM._apply_sava_roles(doc, [role])
	doc.save(ignore_permissions=True)
	frappe.clear_cache(user=email)


def _employee(name, project, status="Active", user=None):
	found = frappe.db.get_value("Employee", {"employee_name": name}, "name")
	if found:
		return found
	doc = frappe.get_doc({"doctype": "Employee", "employee_name": name, "designation": DESIG, "department": DEPT,
		"project": project, "company": EA._company(), "status": status, "user": user})
	doc.insert(ignore_permissions=True)
	return doc.name


def _cleanup():
	frappe.set_user("Administrator")
	ids = frappe.get_all("Employee", filters={"employee_name": ["like", "ATTCHK %"]}, pluck="name")
	for att in frappe.get_all("Employee Attendance", filters={"employee": ["in", ids or [""]]}, pluck="name"):
		frappe.delete_doc("Employee Attendance", att, ignore_permissions=True, force=True)
	for emp in ids:
		frappe.delete_doc("Employee", emp, ignore_permissions=True, force=True)
	frappe.db.commit()


def run():
	frappe.set_user("Administrator")
	frappe.local.lang = "en"
	try:
		_run()
	finally:
		_cleanup()
		frappe.set_user("Administrator")
	print("\nDone: %d OK, %d FAILED" % (A.RESULT["ok"], A.RESULT["failed"]))


def _run():
	_cleanup()  # leftovers of an earlier run
	company = EA._company()
	check("the Administrator resolves to a company", bool(company), "no Books Company found")
	projects = frappe.get_all("Project", filters={"status": "Open", "company": company}, pluck="name", order_by="name asc")
	if len(projects) < 2:
		fail("need two Open projects in %s, found %d" % (company, len(projects)))
		return
	P1, P2 = projects[0], projects[1]
	print("INFO    projects used: %s and %s (company %s)" % (P1, P2, company))

	_user(SE_USER, "Site Engineer", ["inventory"])
	_user(PM_USER, "Purchase Manager", ["bills", "inventory", "reports", "customers"])
	e1 = _employee("ATTCHK One", P1)
	e2 = _employee("ATTCHK Two", P1)
	e3 = _employee("ATTCHK Three", P2)
	e4 = _employee("ATTCHK Inactive", P1, status="Inactive")
	ese = _employee("ATTCHK Site Eng", P1, user=SE_USER)
	frappe.db.commit()
	ok("5 test employees and 2 test users ready")

	print("\n--- A: doctype rules ---")
	def new(emp, date, status="Present"):
		return frappe.get_doc({"doctype": "Employee Attendance", "employee": emp, "attendance_date": date, "status": status})
	first = new(e3, D1)
	first.insert(ignore_permissions=True)
	check("a record saves, with the employee name, project and company filled in",
		first.employee_name == "ATTCHK Three" and first.project == P2 and first.company == company, first.as_dict())
	check("marked_by is the user who saved it", first.marked_by == "Administrator", first.marked_by)
	A.expect_block("a second record for the same employee and date", lambda: new(e3, D1, "Absent").insert(ignore_permissions=True), "already exists")
	A.expect_block("a status that is not in the list", lambda: new(e3, D2, "Late").insert(ignore_permissions=True), "must be one of")
	A.expect_block("a future date", lambda: new(e3, add_days(nowdate(), 1)).insert(ignore_permissions=True), "future")
	A.expect_block("an Inactive employee", lambda: new(e4, D1).insert(ignore_permissions=True), "not active")
	frappe.delete_doc("Employee Attendance", first.name, ignore_permissions=True, force=True)
	frappe.db.commit()

	print("\n--- B: get_employees ---")
	rows = EA.get_employees(D1, department=DEPT)
	check("department filter returns the 4 Active test employees, not the Inactive one",
		_names(rows) == {"ATTCHK One", "ATTCHK Two", "ATTCHK Three", "ATTCHK Site Eng"}, _names(rows))
	check("nobody is marked yet", all(r["marked"] is None for r in rows))
	check("project filter keeps only that project", _names(EA.get_employees(D1, project=P2, department=DEPT)) == {"ATTCHK Three"})
	check("designation filter works", len(EA.get_employees(D1, department=DEPT, designation=DESIG)) == 4)
	check("a designation nobody has returns nothing", EA.get_employees(D1, department=DEPT, designation="ATTCHK None") == [])
	A.expect_block("get_employees without a date", lambda: EA.get_employees(""), "date")

	print("\n--- C: mark_attendance ---")
	res = EA.mark_attendance(D1, "Present", [e1, e2, e3])
	check("three employees marked Present", res["created"] == 3 and res["skipped"] == [], res)
	res = EA.mark_attendance(D1, "Absent", [e1, e4, "EMP-NOPE-00000"])
	reasons = {s["employee"]: s["reason"] for s in res["skipped"]}
	check("nothing created when all three are skipped", res["created"] == 0, res)
	check("already marked is skipped", "Already marked" in reasons.get(e1, ""), reasons)
	check("an Inactive employee is skipped", "not Active" in reasons.get(e4, ""), reasons)
	check("an unknown employee is skipped", "not found" in reasons.get("EMP-NOPE-00000", ""), reasons)
	check("the first status was not changed by the second call", frappe.db.get_value(
		"Employee Attendance", {"employee": e1, "attendance_date": D1}, "status") == "Present")
	res = EA.mark_attendance(D1, "Absent", json.dumps([e1, ese]))
	check("a JSON string list works, and only the unmarked one is created", res["created"] == 1, res)
	rows = EA.get_employees(D1, department=DEPT)
	status = {r["employee_name"]: (r["marked"] or {}).get("status") for r in rows}
	check("get_employees now shows each marked status",
		status == {"ATTCHK One": "Present", "ATTCHK Two": "Present", "ATTCHK Three": "Present", "ATTCHK Site Eng": "Absent"}, status)
	A.expect_block("no employee ticked", lambda: EA.mark_attendance(D1, "Present", []), "at least one")
	A.expect_block("bad status", lambda: EA.mark_attendance(D1, "Late", [e1]), "must be one of")
	A.expect_block("future date", lambda: EA.mark_attendance(add_days(nowdate(), 1), "Present", [e1]), "future")
	frappe.db.commit()

	print("\n--- D: marked_list and update_status ---")
	lst = EA.marked_list(D1)
	mine = [r for r in lst if r["employee_name"].startswith("ATTCHK")]
	check("marked_list shows the 4 records of that date", len(mine) == 4, len(mine))
	check("marked_list project filter", _names(EA.marked_list(D1, project=P2)) >= {"ATTCHK Three"}
		and "ATTCHK One" not in _names(EA.marked_list(D1, project=P2)))
	rec = next(r for r in mine if r["employee_name"] == "ATTCHK Two")
	out = EA.update_status(rec["name"], "On Leave")
	check("update_status changes the status", out["status"] == "On Leave" and frappe.db.get_value(
		"Employee Attendance", rec["name"], "status") == "On Leave")
	A.expect_block("update_status with a bad status", lambda: EA.update_status(rec["name"], "Late"), "must be one of")
	A.expect_block("update_status on a record that does not exist", lambda: EA.update_status("ATT-0000-00000", "Present"), "not found")
	EA.update_status(rec["name"], "Present")
	frappe.db.commit()

	print("\n--- E: monthly_sheet ---")
	EA.mark_attendance(D2, "Half Day", [e1])
	EA.mark_attendance(D3, "Absent", [e1])
	EA.mark_attendance(D2, "On Leave", [e2])
	frappe.db.commit()
	sheet = EA.monthly_sheet(MONTH, department=DEPT)
	check("November has 30 days", sheet["days"] == 30 and sheet["month_start"] == "2026-11-01" and sheet["month_end"] == "2026-11-30", sheet["days"])
	byname = {r["employee_name"]: r for r in sheet["rows"]}
	check("rows are the 4 Active test employees (the Inactive one has no records)",
		set(byname) == {"ATTCHK One", "ATTCHK Two", "ATTCHK Three", "ATTCHK Site Eng"}, set(byname))
	one = byname.get("ATTCHK One") or {}
	check("ATTCHK One: marks by day number", one.get("marks") == {2: "Present", 3: "Half Day", 4: "Absent"}, one.get("marks"))
	check("ATTCHK One: P 1, A 1, H 1, L 0, days worked 1.5",
		(one.get("present"), one.get("absent"), one.get("half"), one.get("leave"), one.get("days_worked")) == (1, 1, 1, 0, 1.5), one)
	two = byname.get("ATTCHK Two") or {}
	check("ATTCHK Two: Present and On Leave", (two.get("present"), two.get("leave"), two.get("days_worked")) == (1, 1, 1), two)
	check("rows are sorted by name", [r["employee_name"] for r in sheet["rows"]] == sorted(
		[r["employee_name"] for r in sheet["rows"]], key=str.lower))
	check("project filter on the sheet", _names(EA.monthly_sheet(MONTH, project=P2, department=DEPT)["rows"]) == {"ATTCHK Three"})
	check("another month is empty for these employees", EA.monthly_sheet("2026-10", department=DEPT)["rows"] == []
		or all(r["present"] + r["absent"] + r["half"] + r["leave"] == 0 for r in EA.monthly_sheet("2026-10", department=DEPT)["rows"]))
	A.expect_block("monthly_sheet without a month", lambda: EA.monthly_sheet(""), "month")
	A.expect_block("monthly_sheet with a bad month", lambda: EA.monthly_sheet("December"), "month")

	print("\n--- F: scope by role ---")
	frappe.set_user(SE_USER)
	try:
		seen = _names(EA.get_employees(D1, department=DEPT))
		check("Site Engineer sees only their project's employees", seen == {"ATTCHK One", "ATTCHK Two", "ATTCHK Site Eng"}, seen)
		check("Site Engineer asking for the other project gets nothing", EA.get_employees(D1, project=P2, department=DEPT) == [])
		res = EA.mark_attendance(D3, "Present", [e3])
		check("Site Engineer cannot mark an employee of another project",
			res["created"] == 0 and "project you manage" in (res["skipped"] or [{}])[0].get("reason", ""), res)
		res = EA.mark_attendance(D3, "Present", [e2])
		check("Site Engineer can mark an employee of their own project", res["created"] == 1, res)
		other = frappe.db.get_value("Employee Attendance", {"employee": e3, "attendance_date": D1}, "name")
		A.expect_block("Site Engineer cannot change a record of another project", lambda: EA.update_status(other, "Absent"), "project you manage")
		check("marked_list hides the other project", "ATTCHK Three" not in _names(EA.marked_list(D1)))
		check("monthly_sheet hides the other project", "ATTCHK Three" not in _names(EA.monthly_sheet(MONTH, department=DEPT)["rows"]))
		check("monthly_sheet for the other project is empty", EA.monthly_sheet(MONTH, project=P2, department=DEPT)["rows"] == [])
	finally:
		frappe.set_user("Administrator")
	frappe.set_user(PM_USER)
	try:
		seen = _names(EA.get_employees(D1, department=DEPT))
		check("Purchase Manager sees every project's employees", seen == {"ATTCHK One", "ATTCHK Two", "ATTCHK Three", "ATTCHK Site Eng"}, seen)
		res = EA.mark_attendance(D3, "Present", [e3])
		check("Purchase Manager can mark an employee of any project", res["created"] == 1, res)
	finally:
		frappe.set_user("Administrator")
	frappe.db.commit()