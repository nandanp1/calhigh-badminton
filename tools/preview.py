from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os, time, subprocess, threading, sys
os.chdir(Path(__file__).resolve().parents[1])
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
def update():
    while True:
        try:
            subprocess.run(["node","tools/schedule.cjs"], timeout=25,check=True)
        except (OSError,subprocess.SubprocessError) as e:
            print('Using saved calendar snapshot.',e)
        time.sleep(900)
if __name__ == '__main__':
    server=ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8743),Handler)
    threading.Thread(target=update,daemon=True).start()
    server.serve_forever()
