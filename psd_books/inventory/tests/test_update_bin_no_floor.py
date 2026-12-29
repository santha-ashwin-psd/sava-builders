"""Regression tests: update_bin() must never lift a negative Bin to zero.

Before the fix, any PO/PI/SO/DN/SI/PR touch on an item whose Bin was negative
reset actual_qty to 0 (max(0.0, ...)), so the Bin drifted away from the ledger.

Run in the bench (no database writes, everything is mocked):
	bench --site sava run-tests --module psd_books.inventory.tests.test_update_bin_no_floor
"""
import unittest
from unittest import mock

import frappe

from psd_books.inventory import utils


def _bin(actual=0.0, reserved=0.0, ordered=0.0, value=0.0, rate=0.0):
	return frappe._dict(actual_qty=actual, reserved_qty=reserved, ordered_qty=ordered,
	                    stock_value=value, valuation_rate=rate)


class TestUpdateBinNoFloor(unittest.TestCase):
	def _run(self, row, **kwargs):
		"""Call update_bin against a fake Bin row and return what it wrote."""
		with mock.patch.object(utils, "get_or_create_bin", return_value="BIN-1"), \
		     mock.patch.object(utils.frappe.db, "get_value", return_value=row), \
		     mock.patch.object(utils.frappe.db, "set_value") as set_value:
			utils.update_bin("ITEM", "WH", **kwargs)
		self.assertEqual(set_value.call_count, 1)
		return set_value.call_args[0][2]  # the updates dict

	def test_negative_bin_untouched_by_ordered_change(self):
		w = self._run(_bin(actual=-5), ordered_qty_delta=1)
		self.assertNotIn("actual_qty", w)       # actual_qty is not written at all
		self.assertNotIn("stock_value", w)
		self.assertNotIn("valuation_rate", w)
		self.assertEqual(w["ordered_qty"], 1)
		self.assertEqual(w["projected_qty"], -4)  # -5 + 1 ordered

	def test_negative_bin_untouched_by_reserved_change(self):
		w = self._run(_bin(actual=-5, reserved=2), reserved_qty_delta=-2)
		self.assertNotIn("actual_qty", w)
		self.assertEqual(w["reserved_qty"], 0)

	def test_actual_qty_delta_is_not_floored(self):
		w = self._run(_bin(actual=-5), actual_qty_delta=3)
		self.assertEqual(w["actual_qty"], -2)     # not 0

	def test_issue_below_zero_goes_negative(self):
		w = self._run(_bin(actual=2, value=200, rate=100), actual_qty_delta=-5)
		self.assertEqual(w["actual_qty"], -3)

	def test_reserved_and_ordered_still_floor_at_zero(self):
		w = self._run(_bin(reserved=1, ordered=1), reserved_qty_delta=-5, ordered_qty_delta=-5)
		self.assertEqual(w["reserved_qty"], 0)
		self.assertEqual(w["ordered_qty"], 0)

	def test_positive_bin_unchanged_behaviour(self):
		w = self._run(_bin(actual=10, value=1000, rate=100), actual_qty_delta=5, incoming_rate=120)
		self.assertEqual(w["actual_qty"], 15)
		self.assertEqual(w["stock_value"], 1600)


if __name__ == "__main__":
	unittest.main()
