#!/usr/bin/env python3
"""Pre-Code Risk-Management Verification Gate and Antigravity PreToolUse Hook."""

from __future__ import annotations

import argparse
import fnmatch
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

AGENT_DIR = Path(__file__).resolve().parents[3]  # .agent/
WORKSPACE_ROOT = AGENT_DIR.parent
GATE_DIR = AGENT_DIR / "risk-gate"
APPROVAL_FILE = GATE_DIR / "approval.json"
AUDIT_LOG = GATE_DIR / "audit.log"

CODE_EXTENSIONS = {
    ".py", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx",
    ".vue", ".svelte", ".html", ".css", ".scss", ".sass", ".less",
    ".sql", ".prisma", ".cs", ".java", ".kt", ".go", ".rs", ".rb", ".php",
    ".sh", ".ps1", ".bat", ".cmd", ".yml", ".yaml", ".toml",
}

CODE_FILENAMES = {
    "package.json", "tsconfig.json", "jsconfig.json", "dockerfile",
    "makefile", "pyproject.toml", "requirements.txt", "poetry.lock",
    "cargo.toml", "go.mod", "pom.xml", "build.gradle",
}

DOC_EXTENSIONS = {".md", ".txt", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".pdf"}

PROTECTED_GATE_REL_PATHS = {
    ".agent/hooks.json",
    ".agent/risk-gate/approval.json",
    ".agent/risk-gate/audit.log",
    ".agent/skills/risk-management/scripts/risk_gate.py",
    ".agent/rules/risk-management-gate.md",
}

FILE_WRITE_TOOLS = {
    "write_file",
    "edit_file",
    "write_to_file",
    "replace_file_content",
    "multi_replace_file_content",
}

SHELL_WRITE_RE = re.compile(
    r"(?:^|[;\s|&])(?:out-file|set-content|add-content|tee\b)|(?<![<>])>{1,2}\s*([^\s;|&\"']+|\"[^\"]+\"|'[^']+')",
    re.IGNORECASE,
)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def to_workspace_rel(raw_path: str, cwd: str | None = None) -> str | None:
    if not raw_path:
        return None
    p = Path(raw_path)
    if not p.is_absolute():
        base = Path(cwd) if cwd else WORKSPACE_ROOT
        p = base / p
    try:
        resolved = p.resolve()
        root_resolved = WORKSPACE_ROOT.resolve()
        rel = resolved.relative_to(root_resolved)
        return rel.as_posix()
    except ValueError:
        return None


def is_code_file(rel_path: str) -> bool:
    p = Path(rel_path)
    name_lower = p.name.lower()
    suffix_lower = p.suffix.lower()

    if rel_path in PROTECTED_GATE_REL_PATHS:
        return True

    # Documentation and markdown artifacts outside app code are exempt
    if suffix_lower in DOC_EXTENSIONS:
        return False

    # Skills/docs/workflows markdown or config assets inside .agent/ (except protected gate files)
    if rel_path.startswith(".agent/skills/"):
        return False

    if suffix_lower in CODE_EXTENSIONS:
        return True
    if name_lower in CODE_FILENAMES:
        return True
    if name_lower.startswith(("vite.config.", "vitest.config.", "jest.config.", "playwright.config.", "next.config.", "docker-compose.")):
        return True
    if suffix_lower == ".json" and not rel_path.startswith((".agent/", "01_RD/", "02_BD/", "03_DD/", "04_review/", "05_UT/", "logs/")):
        return True

    return False


def append_audit(event: str, detail: dict) -> None:
    GATE_DIR.mkdir(parents=True, exist_ok=True)
    entry = {
        "timestamp": utc_now().isoformat(),
        "event": event,
        **detail,
    }
    with AUDIT_LOG.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry, ensure_ascii=False) + "\n")


def load_approval() -> dict | None:
    if not APPROVAL_FILE.exists():
        return None
    try:
        return json.loads(APPROVAL_FILE.read_text(encoding="utf-8"))
    except Exception:
        return None


def scope_matches(rel_path: str, scopes: list[str]) -> bool:
    rel_norm = rel_path.lstrip("./")
    for raw_pat in scopes:
        pat = raw_pat.strip().replace("\\", "/").lstrip("./")
        if not pat:
            continue
        if pat.endswith("/**"):
            prefix = pat[:-3].rstrip("/")
            if rel_norm == prefix or rel_norm.startswith(prefix + "/"):
                return True
        if pat.endswith("/"):
            if rel_norm.startswith(pat):
                return True
        if fnmatch.fnmatch(rel_norm, pat):
            return True
    return False


def check_gate_for_path(rel_path: str) -> tuple[bool, str]:
    if rel_path in PROTECTED_GATE_REL_PATHS:
        return (
            False,
            f"BLOCKED BY RISK-MANAGEMENT GATE: Khong duoc sua truc tiep file bao ve '{rel_path}'. "
            "Hay su dung CLI `python .agent/skills/risk-management/scripts/risk_gate.py`.",
        )

    approval = load_approval()
    if not approval or approval.get("status") != "APPROVED":
        return (
            False,
            f"BLOCKED BY RISK-MANAGEMENT GATE: Chua co phe duyet APPROVED tu skill `risk-management` "
            f"truoc khi sinh/sua code '{rel_path}'. Hay kich hoat skill `risk-management` "
            f"(.agent/skills/risk-management/SKILL.md), chay phan tich 4 Tang + Ma tran 7 Truc, "
            f"roi chay `python .agent/skills/risk-management/scripts/risk_gate.py approve --entity ... --mode ... --scope \"{rel_path}\" --fmea --premortem --invariants --seven-axis --summary \"...\"`.",
        )

    expires_raw = approval.get("expires_at", "")
    try:
        expires_dt = datetime.fromisoformat(expires_raw)
        if expires_dt.tzinfo is None:
            expires_dt = expires_dt.replace(tzinfo=timezone.utc)
        if utc_now() > expires_dt:
            return (
                False,
                f"BLOCKED BY RISK-MANAGEMENT GATE: Phieu phe duyet cho entity '{approval.get('entity')}' "
                f"da het han luc {expires_raw}. Hay verify lai bang `risk-management` va chay `risk_gate.py approve` moi.",
            )
    except Exception:
        return False, "BLOCKED BY RISK-MANAGEMENT GATE: Phieu phe duyet khong hop le (expires_at loi)."

    checks = approval.get("checks", {})
    required_checks = ("fmea", "premortem", "invariants", "seven_axis")
    if not all(checks.get(k) is True for k in required_checks):
        return (
            False,
            "BLOCKED BY RISK-MANAGEMENT GATE: Thieu xac nhan du 4 buoc kiem dinh "
            "(fmea, premortem, invariants, seven_axis).",
        )

    scopes = approval.get("approved_scopes", [])
    if not scope_matches(rel_path, scopes):
        return (
            False,
            f"BLOCKED BY RISK-MANAGEMENT GATE: File '{rel_path}' nam ngoai pham vi da duoc phe duyet "
            f"({scopes}). Hay verify rieng cho pham vi nay bang `risk-management` va cap nhat `risk_gate.py approve --scope ...`.",
        )

    return True, f"APPROVED by risk-management (entity={approval.get('entity')}, mode={approval.get('mode')})"


def cmd_session_start(_args: argparse.Namespace) -> int:
    msg = (
        "[RISK-MANAGEMENT GATE ACTIVE] Truoc khi sinh hoac sua BAT KY file code nao "
        "(Next.js UI, API Routes, src/lib, Test, Script), bat buoc phai kich hoat skill `risk-management`, "
        "verify du 4 Tang + Ma tran 7 Truc cho EnglishTracker, va chay "
        "`python .agent/skills/risk-management/scripts/risk_gate.py approve ...` de mo cong PreToolUse."
    )
    print(json.dumps({"injectSteps": [{"systemMessage": {"systemMessage": msg}}]}, ensure_ascii=False))
    return 0


def extract_target_path(tool_args: dict) -> str | None:
    for key in ("Path", "TargetFile", "path", "file_path", "target_file"):
        val = tool_args.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()
    return None


def cmd_pre_tool_use(_args: argparse.Namespace) -> int:
    raw = sys.stdin.read()
    try:
        payload = json.loads(raw) if raw.strip() else {}
    except Exception as exc:
        print(json.dumps({"decision": "deny", "reason": f"Risk gate JSON parse error: {exc}"}))
        return 0

    tool_call = payload.get("toolCall", {})
    tool_name = str(tool_call.get("name", "")).lower()
    tool_args = tool_call.get("args") or {}
    cwd = payload.get("cwd") or str(WORKSPACE_ROOT)

    if tool_name in FILE_WRITE_TOOLS:
        target = extract_target_path(tool_args)
        if not target:
            print(json.dumps({"decision": "allow"}))
            return 0

        rel_path = to_workspace_rel(target, cwd)
        if rel_path is None:
            # Outside workspace root (e.g., Antigravity artifacts/scratch directory)
            print(json.dumps({"decision": "allow"}))
            return 0

        if not is_code_file(rel_path):
            print(json.dumps({"decision": "allow"}))
            return 0

        allowed, reason = check_gate_for_path(rel_path)
        append_audit("pre_tool_use_file", {"tool": tool_name, "path": rel_path, "allowed": allowed})
        if allowed:
            print(json.dumps({"decision": "allow", "reason": reason}, ensure_ascii=False))
        else:
            print(json.dumps({"decision": "deny", "reason": reason}, ensure_ascii=False))
        return 0

    if tool_name == "run_command":
        cmd_line = str(tool_args.get("CommandLine") or tool_args.get("command") or "")
        # Allow legitimate gate CLI invocations
        if "risk_gate.py" in cmd_line:
            print(json.dumps({"decision": "allow"}))
            return 0

        # Detect shell redirections/file-writers targeting workspace code files
        for match in SHELL_WRITE_RE.finditer(cmd_line):
            target = match.group(1)
            if not target:
                continue
            target = target.strip("\"'")
            rel_path = to_workspace_rel(target, cwd)
            if rel_path and is_code_file(rel_path):
                allowed, reason = check_gate_for_path(rel_path)
                append_audit("pre_tool_use_shell", {"path": rel_path, "allowed": allowed})
                if not allowed:
                    print(json.dumps({"decision": "deny", "reason": reason}, ensure_ascii=False))
                    return 0

        print(json.dumps({"decision": "allow"}))
        return 0

    print(json.dumps({"decision": "allow"}))
    return 0


def cmd_approve(args: argparse.Namespace) -> int:
    if not (args.fmea and args.premortem and args.invariants and args.seven_axis):
        print("ERROR: Must explicitly confirm --fmea --premortem --invariants --seven-axis.", file=sys.stderr)
        return 2

    if len(args.summary.strip()) < 20:
        print("ERROR: --summary must contain a concrete verification summary (>= 20 chars).", file=sys.stderr)
        return 2

    scopes = [s.strip().replace("\\", "/") for s in args.scope.split(",") if s.strip()]
    if not scopes:
        print("ERROR: --scope must specify at least one file path or glob pattern.", file=sys.stderr)
        return 2

    if args.report:
        rp = Path(args.report)
        if not rp.is_absolute():
            rp = WORKSPACE_ROOT / rp
        if not rp.exists():
            print(f"ERROR: Report file does not exist: {rp}", file=sys.stderr)
            return 2

    now = utc_now()
    expires = now + timedelta(minutes=args.ttl_minutes)
    record = {
        "status": "APPROVED",
        "skill": "risk-management",
        "version": "4.0",
        "entity": args.entity,
        "mode": args.mode,
        "approved_scopes": scopes,
        "checks": {
            "fmea": bool(args.fmea),
            "premortem": bool(args.premortem),
            "invariants": bool(args.invariants),
            "seven_axis": bool(args.seven_axis),
        },
        "report_path": args.report or "",
        "summary": args.summary.strip(),
        "approved_at": now.isoformat(),
        "expires_at": expires.isoformat(),
    }

    GATE_DIR.mkdir(parents=True, exist_ok=True)
    APPROVAL_FILE.write_text(json.dumps(record, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    append_audit("approve", {"entity": args.entity, "mode": args.mode, "scopes": scopes, "summary": args.summary.strip()})
    print(f"RISK GATE APPROVED: entity={args.entity} mode={args.mode} scopes={scopes} expires={expires.isoformat()}")
    return 0


def cmd_revoke(args: argparse.Namespace) -> int:
    GATE_DIR.mkdir(parents=True, exist_ok=True)
    record = {
        "status": "LOCKED",
        "skill": "risk-management",
        "version": "4.0",
        "revoked_at": utc_now().isoformat(),
        "reason": args.reason,
    }
    APPROVAL_FILE.write_text(json.dumps(record, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    append_audit("revoke", {"reason": args.reason})
    print("RISK GATE LOCKED (approval revoked).")
    return 0


def cmd_status(_args: argparse.Namespace) -> int:
    approval = load_approval()
    if not approval:
        print("RISK GATE STATUS: LOCKED (no approval.json yet)")
        return 0
    print(json.dumps(approval, indent=2, ensure_ascii=False))
    return 0


def cmd_verify_code(args: argparse.Namespace) -> int:
    findings: list[str] = []
    warnings: list[str] = []

    todo_re = re.compile(r"\b(TODO|FIXME|NotImplementedError)\b")
    skip_re = re.compile(r"(\.skip\(|@pytest\.mark\.skip|xit\(|xdescribe\(|\[Skip\])")
    clock_re = re.compile(r"\b(Date\.now\(|new Date\(\)|datetime\.now\(|datetime\.today\(|date\.today\()")

    for raw in args.paths:
        p = Path(raw)
        if not p.is_absolute():
            p = WORKSPACE_ROOT / p
        if not p.exists() or not p.is_file():
            findings.append(f"Missing target file: {raw}")
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        for idx, line in enumerate(text.splitlines(), 1):
            if todo_re.search(line):
                findings.append(f"{raw}:{idx}: Unfinished placeholder/TODO -> {line.strip()}")
            if skip_re.search(line):
                findings.append(f"{raw}:{idx}: Skipped test detected -> {line.strip()}")
            if clock_re.search(line) and "test" not in p.name.lower():
                warnings.append(f"{raw}:{idx}: Direct system clock call (ensure timezone-safe date helper like parseCustomDate/toLocalDateString if comparing calendar dates) -> {line.strip()}")

    for w in warnings:
        print("WARN:", w)
    if findings:
        for f in findings:
            print("FAIL:", f)
        return 1
    print(f"VERIFY-CODE PASSED ({len(args.paths)} file(s) checked, {len(warnings)} warning(s)).")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Risk-Management Pre-Code Approval Gate")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("session-start", help="SessionStart hook handler")
    sub.add_parser("pre-tool-use", help="PreToolUse hook handler")
    sub.add_parser("status", help="Show current risk-gate approval status")

    p_app = sub.add_parser("approve", help="Record APPROVED risk verification for a scope")
    p_app.add_argument("--entity", required=True, help="Entity/Module name (e.g. Assignment, Submission, SRS, Audio, Sync, Auth, UI)")
    p_app.add_argument("--mode", required=True, choices=["mode1", "mode2", "mode3"])
    p_app.add_argument("--scope", required=True, help="Comma-separated relative file paths or globs")
    p_app.add_argument("--summary", required=True, help="Concise verification summary")
    p_app.add_argument("--report", default="", help="Optional path to verification report markdown")
    p_app.add_argument("--ttl-minutes", type=int, default=60, help="Approval lifetime in minutes (default 60)")
    p_app.add_argument("--fmea", action="store_true", help="Confirm Tier 1 FMEA completed")
    p_app.add_argument("--premortem", action="store_true", help="Confirm Tier 2 Pre-Mortem & Parity completed")
    p_app.add_argument("--invariants", action="store_true", help="Confirm Tier 3 Invariants & BR rules verified")
    p_app.add_argument("--seven-axis", action="store_true", help="Confirm 7-Axis Risk Matrix verified")

    p_rev = sub.add_parser("revoke", help="Lock the risk gate after completing a task/slice")
    p_rev.add_argument("--reason", default="Task completed", help="Reason for locking")

    p_ver = sub.add_parser("verify-code", help="Static sanity check on generated code files")
    p_ver.add_argument("paths", nargs="+", help="Code/test files to verify")

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    dispatch = {
        "session-start": cmd_session_start,
        "pre-tool-use": cmd_pre_tool_use,
        "approve": cmd_approve,
        "revoke": cmd_revoke,
        "status": cmd_status,
        "verify-code": cmd_verify_code,
    }
    return dispatch[args.cmd](args)


if __name__ == "__main__":
    raise SystemExit(main())
