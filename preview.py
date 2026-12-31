"""Serve only the compiled web directory on loopback. Never start a public server."""
import os, webbrowser, argparse
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class Preview(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.glb':'model/gltf-binary','.webp':'image/webp','.js':'text/javascript','.woff2':'font/woff2'}
    def list_directory(self, path):
        return self.send_error(404)
    def log_message(self,*_):pass

class LocalServer(ThreadingHTTPServer):
    # Let the browser request CSS, JS, fonts and covers together on a cold load.
    request_queue_size=96

parser=argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=0)
parser.add_argument('--no-open',action='store_true')
opts=parser.parse_args()
os.chdir(Path(__file__).resolve().parent/'web')
with LocalServer(('127.0.0.1',opts.port),Preview) as server:
    url='http://127.0.0.1:%d/' % server.server_port
    print('gagadodo  /  '+url+'   Ctrl+C to stop.',flush=True)
    if not opts.no_open: webbrowser.open(url)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
