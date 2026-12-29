"""Start the local site and open its browser tab. Standard library only."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import hashlib
import threading
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

def main():
    expected = hashlib.sha256((ROOT / "index.html").read_bytes()).digest()
    for port in range(4173, 4184):
        url = f"http://127.0.0.1:{port}/"
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(ROOT)))
        except OSError:
            try:
                with urllib.request.urlopen(url, timeout=1) as response:
                    current = response.read(200000)
                if hashlib.sha256(current).digest() == expected:
                    webbrowser.open(url)
                    print("GLITCH SLICES YA ESTÁ ABIERTO: " + url)
                    return
            except Exception:
                pass
            continue
        print("GLITCH SLICES - BY MR TRONCH")
        print(url)
        print("LA WEB SE ABRE AUTOMÁTICAMENTE. PERMITE LA CÁMARA PARA EMPEZAR.")
        print("DEJA ESTA VENTANA ABIERTA. CTRL+C PARA CERRAR EL SERVIDOR.")
        threading.Timer(.4, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            server.server_close()
        return
    raise SystemExit("No hay un puerto disponible entre 4173 y 4183.")

if __name__ == "__main__":
    main()
