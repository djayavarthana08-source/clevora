"""Lightweight Python server serving single-page index.html and /api/contact."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from datetime import datetime, timezone
import json
import os
import time

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = BASE_DIR / "data"
LEADS_FILE = DATA_DIR / "leads.json"


def ensure_storage() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not LEADS_FILE.exists():
        LEADS_FILE.write_text("[]", encoding="utf-8")


class ClevoraHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def address_string(self) -> str:
        return self.client_address[0]

    def end_headers(self) -> None:
        if self.path.startswith("/images/"):
            self.send_header("Cache-Control", "public, max-age=3600")
        elif self.path.endswith((".css", ".js")):
            self.send_header("Cache-Control", "public, max-age=60")
        super().end_headers()

    def _send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        clean_path = self.path.split("?", 1)[0]
        if clean_path == "/api/health":
            self._send_json(200, {"status": "ok"})
            return

        target = PUBLIC_DIR / clean_path.lstrip("/")
        if clean_path == "/" or not target.is_file():
            self.path = "/index.html"

        super().do_GET()

    def do_POST(self) -> None:
        clean_path = self.path.split("?", 1)[0]
        if clean_path != "/api/contact":
            self._send_json(404, {"message": "Not found."})
            return

        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8")) if raw else {}
        except json.JSONDecodeError:
            self._send_json(400, {"message": "Invalid JSON payload."})
            return

        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip()
        message = str(data.get("message", "")).strip()
        phone = str(data.get("phone", "")).strip()
        service = str(data.get("service", "")).strip() or "Not specified"

        if not name or not email or not message:
            self._send_json(400, {"message": "Please provide your name, email and message."})
            return

        ensure_storage()
        lead = {
            "id": str(int(time.time() * 1000)),
            "name": name,
            "email": email,
            "phone": phone,
            "service": service,
            "message": message,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }

        try:
            leads = json.loads(LEADS_FILE.read_text(encoding="utf-8"))
            leads.append(lead)
            LEADS_FILE.write_text(json.dumps(leads, indent=2), encoding="utf-8")
            self._send_json(201, {"message": "Thanks! Your enquiry has been received."})
        except OSError:
            self._send_json(500, {"message": "Sorry, something went wrong. Please try again."})


if __name__ == "__main__":
    ensure_storage()
    port = int(os.environ.get("PORT", "3000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), ClevoraHandler)
    print(f"Clevora website running at http://127.0.0.1:{port}", flush=True)
    server.serve_forever()
