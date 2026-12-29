# Copyright (c) 2026, PS Digitise and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import getdate, nowdate

STATUSES = ("Present", "Absent", "Half Day", "On Leave")


class EmployeeAttendance(Document):
	"""One attendance record per employee per date (marked from the Attendance screen)."""

	def validate(self):
		if self.status not in STATUSES:
			frappe.throw(_("Status must be one of: {0}").format(", ".join(STATUSES)))
		if not self.attendance_date:
			frappe.throw(_("Date is required"))
		if getdate(self.attendance_date) > getdate(nowdate()):
			frappe.throw(_("Attendance can't be marked for a future date"))
		self._load_employee()
		self._check_duplicate()
		if self.is_new() or not self.marked_by:
			self.marked_by = frappe.session.user

	def _load_employee(self):
		emp = frappe.db.get_value(
			"Employee", self.employee, ["employee_name", "status", "project", "company"], as_dict=True)
		if not emp:
			frappe.throw(_("Employee {0} does not exist").format(self.employee))
		if self.is_new() and emp.status != "Active":
			frappe.throw(_("Employee {0} is not Active").format(self.employee))
		self.employee_name = emp.employee_name
		# Project and company follow the employee as at the time the record is created.
		if self.is_new():
			self.project = emp.project or None
			self.company = emp.company or None

	def _check_duplicate(self):
		other = frappe.db.get_value(
			"Employee Attendance",
			{"employee": self.employee, "attendance_date": self.attendance_date,
			 "name": ["!=", self.name or ""]},
			"name")
		if other:
			frappe.throw(_("Attendance for {0} on {1} already exists ({2})").format(
				self.employee_name or self.employee, self.attendance_date, other))