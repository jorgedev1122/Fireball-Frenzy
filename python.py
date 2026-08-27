"""Servidor local para executar Fireball Frenzy com ES Modules."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

PORT = 8080

if __name__ == "__main__":
    server = ThreadingHTTPServer(("localhost", PORT), SimpleHTTPRequestHandler)
    print(f"Fireball Frenzy disponível em http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()
