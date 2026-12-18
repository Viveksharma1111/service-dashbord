"""Local-only Django launcher without blocking reverse DNS on startup."""

import os
from socketserver import TCPServer

from django.core.servers.basehttp import ThreadedWSGIServer, WSGIRequestHandler
from django.core.wsgi import get_wsgi_application


class LocalServer(ThreadedWSGIServer):
    def server_bind(self):
        TCPServer.server_bind(self)
        self.server_name, self.server_port = self.server_address
        self.setup_environ()


if __name__ == "__main__":
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "settings")
    app = get_wsgi_application()
    with LocalServer(("127.0.0.1", 8000), WSGIRequestHandler) as server:
        server.set_app(app)
        server.serve_forever()
