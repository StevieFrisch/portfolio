# Local preview server for the portfolio.
# Same as `python3 -m http.server 4321`, but tells browsers never to cache files,
# so edits to CSS/JS show up on a normal refresh.
# Run from this folder:  python3 serve.py
import http.server
import os

os.chdir(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("", 4321), NoCacheHandler).serve_forever()
