"""
Patch v1_33: recompute the stored running balance on Stock Ledger Entries in
DATE order (posting_date, posting_time, creation, name).

qty_after_transaction / stock_value are snapshots taken at submit time. Back-dated
vouchers and the reversal rows of cancelled vouchers (posted at 00:00:01) made the
stored balance disagree with the date order the Stock Ledger is read in.

Cancelled vouchers and their reversal rows (net zero) are left out of the sum and left untouched.
Changes ONLY qty_after_transaction / stock_value, only on rows that differ.
Never touches actual_qty or any Bin; Bins that disagree with the ledger total are
only printed. Idempotent. Safe to re-run.
"""
import frappe
from frappe.utils import flt


def execute():
	pairs = frappe.db.sql("SELECT DISTINCT item_code, warehouse FROM `tabStock Ledger Entry`")
	changed = 0
	negative = []
	for item_code, warehouse in pairs:
		rows = frappe.db.sql(
			"""
			SELECT name, actual_qty, qty_after_transaction, stock_value, valuation_rate
			FROM `tabStock Ledger Entry`
			WHERE item_code = %s AND warehouse = %s AND is_cancelled = 0
			ORDER BY posting_date, posting_time, creation, name
			""",
			(item_code, warehouse),
			as_dict=True,
		)
		running = 0.0
		for r in rows:
			running = round(running + flt(r.actual_qty), 4)
			if running < -0.0001:
				negative.append((item_code, warehouse, r.name, running))
			value = round(running * flt(r.valuation_rate), 2)
			if abs(flt(r.qty_after_transaction) - running) > 0.0001 or abs(flt(r.stock_value) - value) > 0.005:
				frappe.db.set_value(
					"Stock Ledger Entry", r.name,
					{"qty_after_transaction": running, "stock_value": value},
					update_modified=False,
				)
				changed += 1
	print(f"v1_33: corrected {changed} Stock Ledger Entry rows across {len(pairs)} item/warehouse pairs")

	for item_code, warehouse, name, bal in negative[:50]:
		print(f"v1_33: negative running balance (entry dated before stock existed): {item_code} / {warehouse} / {name}: {bal}")
	if len(negative) > 50:
		print(f"v1_33: ... and {len(negative) - 50} more negative rows")

	# Report only -- Bins are NOT modified here.
	ledger = {
		(r.item_code, r.warehouse): flt(r.q)
		for r in frappe.db.sql(
			"SELECT item_code, warehouse, SUM(actual_qty) AS q FROM `tabStock Ledger Entry` WHERE is_cancelled = 0 GROUP BY item_code, warehouse",
			as_dict=True,
		)
	}
	for b in frappe.db.sql("SELECT item_code, warehouse, actual_qty FROM `tabBin`", as_dict=True):
		q = ledger.get((b.item_code, b.warehouse), 0.0)
		if abs(flt(b.actual_qty) - q) > 0.0001:
			print(f"v1_33: Bin differs from ledger (needs physical count): {b.item_code} / {b.warehouse}: bin={flt(b.actual_qty)} ledger={q}")