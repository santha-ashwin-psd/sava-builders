"""
Custom role / module authorization — layered ON TOP of Frappe's permissions and
the multi-tenant company isolation in utils/tenancy.py.

Capability model:
  • Each gated doctype maps to a module (DOCTYPE_MODULE). A user can touch a
    doctype only if their `mod_<module>` flag is on (read & write).
  • "Books Viewer" is read-only everywhere — every write is blocked.
  • Accountant / Books Manager can read AND write within their granted modules.
  • Company admins (is_company_admin) and bypass roles (Administrator /
    System Manager) have full access.
  • Unmapped doctypes default to allowed, so lookups / non-sensitive doctypes
    never break. A doctype must be explicitly mapped to be gated.

The membership flags live on the "Books Company Member" doctype and are the same
ones surfaced to the SPA by api/session._get_membership.
"""
import frappe
from frappe import _

from psd_books.utils.tenancy import _is_bypass, get_user_company

# Module keys (without the `mod_` prefix), matching api/session._MODULE_FIELDS.
MODULES = (
    "invoices", "bills", "payments", "banking", "inventory",
    "accounts", "reports", "customers", "taxes", "admin",
)
_MOD_FIELDS = tuple(f"mod_{m}" for m in MODULES)

# Granular permission-level enum (Phase 1). Each level implies everything
# below it. Stored on Books Company Member as lvl_<module> Select fields,
# alongside (not yet replacing) the legacy mod_<module> booleans above.
LEVELS = ("None", "View", "Create", "Edit", "Delete")
_LEVEL_INDEX = {lvl: i for i, lvl in enumerate(LEVELS)}
_LVL_FIELDS = tuple(f"lvl_{m}" for m in MODULES)

# Doctypes with is_submittable=1 in this app. "Delete"-level access on one of
# these means cancel, never frappe.client.delete (Frappe won't physically
# delete a submitted doc anyway) -- kept in sync manually against the
# doctype JSONs; verified as of the Phase 0 audit.
SUBMITTABLE_DOCTYPES = {
    "Sales Invoice", "Purchase Invoice", "Purchase Order", "Purchase Receipt",
    "Quotation", "Credit Note", "Delivery Note", "Expense", "Expense Claim",
    "Payment Entry", "Journal Entry", "Stock Entry", "Landed Cost Voucher",
    "Bank Transaction", "Material Request", "Work Order", "BOM",
    "Production Plan", "Asset", "Asset Movement", "Asset Repair",
    "Asset Value Adjustment", "Asset Quantity Adjustment", "Asset Addition", "Asset Disposal", "QC Inspection",
}

# assert_can's `action` -> minimum lvl_<module> required. "cancel" and
# "submit" stay at "Edit" deliberately: they're routine workflow actions
# (e.g. reversing a Work Order's Stock Entry, submitting a draft) gated
# identically to write today, not the destructive tier. Only "delete" (the
# generic delete_doc endpoint) requires the new "Delete" tier -- that's the
# actual new gate this phase introduces.
_ACTION_LEVEL = {
    "read": "View",
    "create": "Create",
    "write": "Edit",
    "submit": "Edit",
    "cancel": "Edit",
    "delete": "Delete",
}


def _level_at_least(level: str, threshold: str) -> bool:
    return _LEVEL_INDEX.get(level, 0) >= _LEVEL_INDEX.get(threshold, 0)


# Doctype → module. Anything not listed is treated as unmapped (allowed).
DOCTYPE_MODULE = {
    # Sales / invoicing
    "Sales Invoice": "invoices", "Quotation": "invoices", "Sales Order": "invoices",
    "Credit Note": "invoices", "Delivery Note": "invoices", "Proforma Invoice": "invoices",
    # Purchases / bills
    "Purchase Invoice": "bills", "Purchase Order": "bills", "Expense": "bills",
    "Expense Claim": "bills", "Debit Note": "bills", "Purchase Receipt": "bills",
    "Request for Quotation": "bills",
    "Supplier Quotation": "bills",
    "Quotation Comparison": "bills",
    # Payments
    "Payment Entry": "payments",
    # Banking
    "Bank Account": "banking", "Bank Transaction": "banking", "Bank Transfer": "banking",
    # Inventory
    "Item": "inventory", "Item Group": "inventory", "Warehouse": "inventory",
    "Stock Entry": "inventory", "Stock Ledger Entry": "inventory", "Price List": "inventory",
    "Landed Cost Voucher": "inventory",
    # Manufacturing
    "BOM": "inventory", "Work Order": "inventory", "Production Plan": "inventory",
    "Job Card": "inventory", "Material Request": "inventory",
    "Project": "inventory",
    "Packing Slip": "inventory", "Alternative Item": "inventory",
    "Material Substitution Log": "inventory",
    "Routing": "inventory", "Operation": "inventory", "Workstation": "inventory",
    "Workstation Type": "inventory",
    "QC Inspection": "inventory", "QC Inspection Template": "inventory",
    "QC Approval Request": "inventory",
    # Assets (mapped to inventory to match Phase 4 frontend gating)
    "Asset": "inventory", "Asset Category": "inventory", "Asset Movement": "inventory",
    "Asset Repair": "inventory", "Asset Value Adjustment": "inventory",
    "Asset Quantity Adjustment": "inventory", "Asset Addition": "inventory",
    "Asset Disposal": "inventory", "Department": "inventory", "Maintenance Log": "inventory",
    # Accounting
    "Account": "accounts", "Journal Entry": "accounts", "Cost Center": "accounts",
    "Fiscal Year": "accounts", "General Ledger Entry": "accounts",
    # Contacts
    "Customer": "customers", "Supplier": "customers", "Contact": "customers", "Address": "customers",
    "Sales Person": "customers",
    # Taxes / GST
    "Tax Template": "taxes",
    "Tax Template Detail": "taxes",
    # Admin / settings
    "Books Company": "admin", "Books Company Member": "admin",
    "Books Settings": "admin", "Books Number Series": "admin",
    "Employee": "admin",
}

# Sava: stores documents (Delivery Note, GRN) are gated by the Inventory module, with
# Material Request, so a Store Keeper or Site Engineer needs no Sales or Bills access.
DOCTYPE_MODULE["Delivery Note"] = "inventory"
DOCTYPE_MODULE["Purchase Receipt"] = "inventory"
# Sava: Labour Contractor (Labour Contract > Contractors) is an admin-module doctype; see SAVA_ACCESS.
DOCTYPE_MODULE["Labour Contractor"] = "admin"
DOCTYPE_MODULE["Labour Activity"] = "admin"
DOCTYPE_MODULE["Labour Worker"] = "admin"
DOCTYPE_MODULE["Labour Contract"] = "admin"
DOCTYPE_MODULE["Labour Weekly Bill"] = "admin"
DOCTYPE_MODULE["Labour Attendance Sheet"] = "admin"
# Sava: Employee Attendance (Settings > Attendance): marked by every Sava job role; a Site Engineer only for
# employees on a project they manage (api/employee_attendance.py).
DOCTYPE_MODULE["Employee Attendance"] = "admin"

# Sava A17: who may read / raise each document, by Sava job role (same as the plan and the
# doctype permission rows). For a user holding at least one Sava role this REPLACES the module
# check for the listed doctypes and keys. "write" covers create, edit, submit and cancel.
# A key that is left out falls back to the module check. Users with no Sava role, company admins
# and bypass users are not affected. Approvals (LPO, comparison, MRN) have their own role checks.
_ALL_SAVA = frozenset({"Site Engineer", "Purchase Manager", "Admin", "Director"})
# Purchase Manager and Admin: everything except approvals. Director: everything, and is the only approver.
_FULL = frozenset({"Purchase Manager", "Admin", "Director"})
_APPROVERS = frozenset({"Director"})
# Labour Contract module (Contractors, Activities, Contract, Weekly Bill, Attendance): Books Admin and Director
# (admin, handled before this table), the Purchase Manager and the Admin job roles. They send for approval;
# only a Director approves (api/labour_*.py check the Director role themselves).
_CONTRACTOR_ROLES = frozenset({"Purchase Manager", "Admin", "Director"})
SAVA_ACCESS = {
    "Project": {"read": _ALL_SAVA},
    "Warehouse": {"read": _ALL_SAVA},
    "Item": {"read": _ALL_SAVA},
    # tax templates feed the purchase order tax dropdown, so every role must see them (read only)
    "Tax Template": {"read": _ALL_SAVA},
    # the Employee dropdown on a Material Request (read only; Employee itself is an Admin-module doctype)
    "Employee": {"read": _ALL_SAVA},
    # Site Engineer works with Material Requests (MRN) only; the MRN is approved by a Director only
    "Material Request": {"read": _ALL_SAVA, "write": _ALL_SAVA, "cancel_delete": _ALL_SAVA},
    "Delivery Note": {"read": _FULL, "write": _FULL},
    "Purchase Receipt": {"read": _FULL, "write": _FULL},
    "QC Inspection": {"write": _FULL},
    # Purchase Manager, Admin and Director may cancel / delete a Purchase Order (Books Admin always can)
    "Purchase Order": {"read": _FULL, "write": _FULL, "cancel_delete": _FULL},
    "Request for Quotation": {"read": _FULL, "write": _FULL},
    "Supplier Quotation": {"read": _FULL, "write": _FULL},
    "Quotation Comparison": {"read": _FULL, "write": _FULL},
    "Purchase Invoice": {"read": _FULL, "write": _FULL},
    "Payment Entry": {"read": _FULL, "write": _FULL},
    "Labour Contractor": {"read": _CONTRACTOR_ROLES, "write": _CONTRACTOR_ROLES, "cancel_delete": _CONTRACTOR_ROLES},
    # Labour Activities: same people as Contractors (Books Admin and Director are admin, handled before this table)
    "Labour Activity": {"read": _CONTRACTOR_ROLES, "write": _CONTRACTOR_ROLES, "cancel_delete": _CONTRACTOR_ROLES},
    # Labour Workers (Labour Contract > Workers, listed on the weekly wages sheet): same people as Contractors
    "Labour Worker": {"read": _CONTRACTOR_ROLES, "write": _CONTRACTOR_ROLES, "cancel_delete": _CONTRACTOR_ROLES},
    # Labour Contracts: same people as Contractors; only a Director approves (api/labour_contract.py)
    "Labour Contract": {"read": _CONTRACTOR_ROLES, "write": _CONTRACTOR_ROLES, "cancel_delete": _CONTRACTOR_ROLES},
    # Labour Weekly Bills: same people; only a Director approves (api/labour_weekly_bill.py)
    "Labour Weekly Bill": {"read": _CONTRACTOR_ROLES, "write": _CONTRACTOR_ROLES, "cancel_delete": _CONTRACTOR_ROLES},
    # Labour Attendance Sheets (weekly wages): same people; only a Director approves (api/labour_attendance.py)
    "Labour Attendance Sheet": {"read": _CONTRACTOR_ROLES, "write": _CONTRACTOR_ROLES, "cancel_delete": _CONTRACTOR_ROLES},
    "Employee Attendance": {"read": _ALL_SAVA, "write": _ALL_SAVA},
}


def _user_sava_roles(user: str) -> frozenset:
    """The Sava job roles this user holds (empty when none)."""
    return _ALL_SAVA & set(frappe.get_roles(user))


def module_for(doctype: str) -> str | None:
    """Return the module key gating `doctype`, or None when unmapped (allowed)."""
    return DOCTYPE_MODULE.get(doctype)


def _membership(user: str) -> dict:
    """Resolve the caller's capability snapshot.
    Keys: bypass, admin, readonly, no_member, role, mods{module: bool},
    levels{module: one of LEVELS}.

    `levels_customized` (Check field on Books Company Member) gates how
    `levels` is computed:
      - False (default, untouched members): `levels` is the max of the
        legacy mod_<module>-derived level (View for Books Viewer, Edit
        otherwise) and whatever lvl_<module> happens to hold. Since
        lvl_<module> Select fields default to "None" and are never written
        by admin.py's older code paths, this additive-only merge means a
        member row nobody has touched via the granular dialog keeps working
        exactly as before -- the "None" default can't accidentally revoke
        access it was never meant to affect.
      - True (admin explicitly saved granular levels via Module Access):
        lvl_<module> is trusted as-is, including an explicit "None" that
        restricts below what the mod_<module> checkbox alone would grant.
        This is what makes the level dropdown a real override once an admin
        has actually used it, without retroactively breaking every existing
        member the first time this feature shipped."""
    if _is_bypass(user):
        return {"bypass": True, "admin": True, "readonly": False, "no_member": False,
                "role": "Books Admin", "mods": {m: True for m in MODULES},
                "levels": {m: "Delete" for m in MODULES}}

    # Scope the lookup to the same company session.py's _get_company() (and
    # now get_user_company()) resolves, and pick deterministically even
    # without a company match — a plain {"user": user} filter with no
    # `company` and no order let a multi-membership user get checked
    # against an arbitrary row instead of the one their session/sidebar
    # was actually showing. See get_user_company()'s docstring for the
    # full story.
    company = get_user_company(user)
    filters = {"user": user, "company": company} if company else {"user": user}
    row = frappe.db.get_value(
        "Books Company Member", filters,
        ["books_role", "is_company_admin", "levels_customized", *_MOD_FIELDS, *_LVL_FIELDS],
        as_dict=True, order_by="creation asc",
    )
    if not row:
        # No membership and not a bypass user → no access (read-only, no modules).
        return {"bypass": False, "admin": False, "readonly": True, "no_member": True,
                "role": "", "mods": {m: False for m in MODULES},
                "levels": {m: "None" for m in MODULES}}

    # A Director has admin access, whatever Books role is stored on the member row.
    admin = (bool(row.get("is_company_admin")) or (row.get("books_role") == "Books Admin")
             or "Director" in set(frappe.get_roles(user)))
    readonly = (row.get("books_role") == "Books Viewer") and not admin
    mods = {m: (admin or bool(row.get(f"mod_{m}"))) for m in MODULES}
    customized = bool(row.get("levels_customized"))

    levels = {}
    for m in MODULES:
        if admin:
            levels[m] = "Delete"
            continue
        legacy = ("View" if readonly else "Edit") if mods[m] else "None"
        stored = row.get(f"lvl_{m}") or "None"
        if customized:
            # Admin has explicitly configured granular levels for this member
            # via Module Access -- trust lvl_<module> as-is, including an
            # explicit "None" that restricts below the checkbox.
            levels[m] = stored
        else:
            # Never explicitly configured -- lvl_<module> only holds its
            # Select-field default ("None") noise, not a real admin decision.
            # Keep the original additive-only behavior so untouched members
            # don't lose access this field wasn't meant to affect.
            levels[m] = stored if _LEVEL_INDEX.get(stored, 0) > _LEVEL_INDEX.get(legacy, 0) else legacy

    # Purchase Manager and Admin manage team members (Settings > Users): give them the
    # Admin / Settings module at Delete level so the Users page buttons are enabled.
    # (Not company-admin: Books Admin-only actions such as SMTP or company settings stay closed.)
    if not admin and not readonly and {"Purchase Manager", "Admin"} & set(frappe.get_roles(user)):
        mods["admin"] = True
        levels["admin"] = "Delete"

    return {
        "bypass": False,
        "admin": admin,
        "readonly": readonly,
        "no_member": False,
        "role": row.get("books_role") or "",
        # Company admins implicitly hold every module.
        "mods": mods,
        "levels": levels,
    }


def can_read(doctype: str, user: str | None = None) -> bool:
    # Delegates to _can_at_level (View threshold) instead of the raw mods
    # boolean, so an explicit lvl_<module>="None" (once levels_customized)
    # actually blocks read access -- same fix as require_module() below and
    # the frontend's can(). Additive for untouched members, so no behavior
    # change for anyone who hasn't used the granular dropdown.
    return _can_at_level(doctype, "View", user)


def can_write(doctype: str, user: str | None = None) -> bool:
    m = _membership(user or frappe.session.user)
    if m["admin"]:
        return True
    if m["no_member"] or m["readonly"]:
        return False
    mod = module_for(doctype)
    if mod is None:
        return True  # unmapped → allowed for non-readonly members
    return m["mods"].get(mod, False)


def _can_at_level(doctype: str, threshold: str, user: str | None = None) -> bool:
    """Granular check: does the caller hold at least `threshold` (one of
    LEVELS) on the module gating `doctype`? Unmapped doctypes fall back to
    the legacy behavior -- allowed for View, allowed for anything else
    unless the caller is read-only/unmapped -- so lookups and non-sensitive
    doctypes keep working exactly as before."""
    user = user or frappe.session.user
    m = _membership(user)
    if m["admin"]:
        return True
    # Projects: a Books Admin / Director (admin, handled above) can do everything. A Project Manager
    # or a Purchase Manager may create one; only a Project Manager may edit one, whatever module
    # level or other Sava role the user holds. The Admin job role may create one too.
    if doctype == "Project" and threshold in ("Create", "Edit"):
        allowed = ("Project Manager", "Purchase Manager", "Admin") if threshold == "Create" else ("Project Manager",)
        return (not m["no_member"] and not m["readonly"]
                and bool(set(allowed) & set(frappe.get_roles(user))))
    rule = SAVA_ACCESS.get(doctype)
    if rule and not m["no_member"]:
        sava = _user_sava_roles(user)
        if sava:
            if threshold == "View":
                if "read" in rule:
                    return bool(sava & rule["read"])
            elif "write" in rule:
                return bool(sava & rule["write"]) and not m["readonly"]
    mod = module_for(doctype)
    if mod is None:
        if threshold == "View":
            return True
        return not (m["no_member"] or m["readonly"])
    return _level_at_least(m["levels"].get(mod, "None"), threshold)


def _cancel_delete_rule(doctype: str, user: str):
    """Sava job-role rule for cancelling / deleting a document ("cancel_delete" in SAVA_ACCESS).
    True / False when the rule decides; None when it does not apply (no rule for the doctype, or the
    user is not a company member or holds no Sava role) so the normal module check runs instead."""
    roles = (SAVA_ACCESS.get(doctype) or {}).get("cancel_delete")
    if not roles:
        return None
    m = _membership(user)
    if m["admin"]:
        return True
    if m["no_member"]:
        return None
    sava = _user_sava_roles(user)
    if not sava:
        return None
    return bool(sava & roles) and not m["readonly"]


def can_cancel_delete(doctype: str, action: str, user: str | None = None) -> bool:
    """Display-side twin of assert_can for "cancel" / "delete" (used by the session payload)."""
    user = user or frappe.session.user
    decided = _cancel_delete_rule(doctype, user)
    if decided is not None:
        return decided
    return _can_at_level(doctype, _ACTION_LEVEL.get(action, "Edit"), user)


def can_create(doctype: str, user: str | None = None) -> bool:
    return _can_at_level(doctype, "Create", user)


def can_edit(doctype: str, user: str | None = None) -> bool:
    return _can_at_level(doctype, "Edit", user)


def can_delete(doctype: str, user: str | None = None) -> bool:
    """"Delete"-level check. For SUBMITTABLE_DOCTYPES this gates the
    document's cancel/void action, not physical row deletion -- see
    SUBMITTABLE_DOCTYPES docstring."""
    return _can_at_level(doctype, "Delete", user)


def _deny(doctype: str, action: str, threshold: str, user: str):
    m = _membership(user)
    if threshold != "View" and m["readonly"] and not m["admin"] and not m["no_member"]:
        msg = _("Your role ({0}) is read-only — you can't modify {1}.").format(
            m["role"] or "Books Viewer", doctype)
    else:
        mod = module_for(doctype)
        if mod:
            have = m["levels"].get(mod, "None")
            msg = _("Your {0} access ({1}) doesn't allow you to {2} {3}.").format(
                mod, have, action, doctype)
        else:
            msg = _("You don't have permission to {0} {1}.").format(action, doctype)
    frappe.throw(msg, frappe.PermissionError)


def assert_can(doctype: str, action: str = "read", user: str | None = None):
    """Raise frappe.PermissionError unless the caller may perform `action`
    (read | write | create | delete | submit | cancel) on `doctype`.

    Routes through the granular lvl_<module> levels via _ACTION_LEVEL. Every
    action except "delete" maps to the same threshold ("View" or "Edit") the
    old can_read/can_write boolean checks enforced, so existing call sites
    behave identically. "delete" now requires the new "Delete" tier -- the
    one real behavior change this phase introduces, and only for the
    generic delete_doc endpoint, which is the sole caller using it today."""
    user = user or frappe.session.user
    if user == "Guest":
        frappe.throw(_("Not permitted"), frappe.PermissionError)
    if action in ("cancel", "delete"):
        decided = _cancel_delete_rule(doctype, user)
        if decided is True:
            return
        if decided is False:
            roles = ", ".join(sorted(SAVA_ACCESS[doctype]["cancel_delete"]))
            frappe.throw(_("Only {0} or a Books Admin can {1} a {2}.").format(roles, action, doctype),
                         frappe.PermissionError)
    threshold = _ACTION_LEVEL.get(action, "Edit")
    if not _can_at_level(doctype, threshold, user):
        _deny(doctype, action, threshold, user)


def require_module(module: str, write: bool = False, user: str | None = None):
    """Enforce module access for standalone endpoints that aren't a single
    doctype save (e.g. GST/TDS posting, banking GL, bulk import)."""
    user = user or frappe.session.user
    if user == "Guest":
        frappe.throw(_("Not permitted"), frappe.PermissionError)
    m = _membership(user)
    if m["admin"]:
        return
    if write and (m["no_member"] or m["readonly"]):
        frappe.throw(_("Your role is read-only — you can't perform this action."),
                     frappe.PermissionError)
    # Level-aware (was: raw mods boolean, which ignored an explicit
    # lvl_<module>="None" set via the granular Permission Levels dropdown).
    # Threshold is "Edit" for write calls, "View" for read calls -- additive
    # for untouched members (mirrors the old boolean), authoritative once
    # levels_customized is set for this member.
    threshold = "Edit" if write else "View"
    if not _level_at_least(m["levels"].get(module, "None"), threshold):
        frappe.throw(_("You don't have access to the {0} module.").format(module),
                     frappe.PermissionError)


# Doctypes whose amendment is limited to the Director (and any Books Admin).
AMEND_DIRECTOR_ONLY = frozenset({"Material Request", "Purchase Order", "Purchase Receipt", "Stock Entry", "Delivery Note"})


def assert_can_amend(doctype: str, user: str | None = None):
    """Only the Director (admin access, see _membership) or a Books Admin may amend these documents."""
    if doctype not in AMEND_DIRECTOR_ONLY:
        return
    user = user or frappe.session.user
    if user == "Guest" or not _membership(user).get("admin"):
        frappe.throw(_("Only the Director or a Books Admin can amend a {0}.").format(doctype),
                     frappe.PermissionError)


def require_write(user: str | None = None):
    """Block read-only roles (and non-members) from any write/action, without
    requiring a specific module. Use for endpoints whose module is ambiguous
    (e.g. recurring/subscriptions, bulk operations). Admins/bypass pass."""
    user = user or frappe.session.user
    if user == "Guest":
        frappe.throw(_("Not permitted"), frappe.PermissionError)
    m = _membership(user)
    if m["admin"]:
        return
    if m["no_member"] or m["readonly"]:
        frappe.throw(_("Your role is read-only — you can't perform this action."),
                     frappe.PermissionError)


def is_readonly(user: str | None = None) -> bool:
    """True when the user is a read-only role (Books Viewer) — not admin/bypass."""
    m = _membership(user or frappe.session.user)
    return bool(m["readonly"] and not m["admin"])


def assert_company(company: str | None, user: str | None = None):
    """Reject a user-supplied `company` that isn't the caller's own company.
    Closes cross-company write/read holes on endpoints that take a company arg."""
    user = user or frappe.session.user
    if _is_bypass(user):
        return
    own = get_user_company(user)
    if not own or (company and company != own):
        frappe.throw(_("You don't have access to that company."), frappe.PermissionError)