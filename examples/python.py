"""Send one "I'm OK" to FiveClose. Python 3.8 or newer, standard library only.

    FIVECLOSE_KEY=fco_... python examples/python.py

Set FIVECLOSE_BASE=https://fiveclose-staging.web.app to try it on staging.
"""
import json
import os
import sys
import urllib.error
import urllib.request

BASE = os.environ.get("FIVECLOSE_BASE", "https://fiveclose.com")


def send_ok(key: str, base: str = BASE) -> str:
    """Returns 'sent', 'removed' (delete the key, don't retry) or 'later' (retry with backoff)."""
    req = urllib.request.Request(f"{base}/api/v1/ok", method="POST", headers={"Authorization": f"Bearer {key}"})
    try:
        with urllib.request.urlopen(req, timeout=15):
            return "sent"
    except urllib.error.HTTPError as e:
        try:
            code = json.load(e).get("code")
        except Exception:
            code = None
        return "removed" if e.code == 401 or code == "invalid_key" else "later"
    except OSError:
        return "later"


def check_key(key: str, base: str = BASE) -> dict:
    """{'valid': True, 'name': ...} while the key is connected, else {'valid': False}."""
    req = urllib.request.Request(f"{base}/api/v1/key", headers={"Authorization": f"Bearer {key}"})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.load(r)
    except (urllib.error.HTTPError, OSError):
        return {"valid": False}


if __name__ == "__main__":
    key = os.environ.get("FIVECLOSE_KEY")
    if not key:
        sys.exit("Set FIVECLOSE_KEY to a key made in FiveClose.")
    print("key:", check_key(key))
    print("signal:", send_ok(key))
