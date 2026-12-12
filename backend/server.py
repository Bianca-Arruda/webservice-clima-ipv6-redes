import socket
import ssl
import os
import json
import time
import requests
from dotenv import load_dotenv  # <-- Importa o dotenv

load_dotenv()

BASE_DIR = os.path.dirname(__file__)
WWW_DIR = os.path.join(BASE_DIR, '../frontend')
CERTS_DIR = os.path.join(BASE_DIR, 'certs')

HOST = '::1'
PORT = 8443
state = {"requests": 0}

API_KEY = os.getenv("OPENWEATHER_API_KEY")
DEFAULT_CITY = "Dourados,BR"

context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain(
    certfile=os.path.join(CERTS_DIR, 'cert.pem'),
    keyfile=os.path.join(CERTS_DIR, 'key.pem')
)

sock = socket.socket(socket.AF_INET6, socket.SOCK_STREAM)
sock.bind((HOST, PORT))
sock.listen(5)
print(f"Servidor HTTPS rodando em https://[::1]:{PORT}/")

while True:
    client_sock, addr = sock.accept()
    conn = None
    try:
        conn = context.wrap_socket(client_sock, server_side=True)
        data = conn.recv(65536)
        if not data:
            conn.close()
            continue

        request = data.decode('utf-8', errors='ignore')
        parts = request.splitlines()[0].split()
        if len(parts) < 2:
            conn.close()
            continue

        method, path = parts[0], parts[1]

        if path.startswith('/api/weather'):
            state["requests"] += 1
            lat = None
            lon = None

            if "?" in path:
                query = path.split("?")[1]
                params = query.split("&")
                for p in params:
                    if "=" in p:
                        k, v = p.split("=")
                        if k == "lat": lat = v
                        if k == "lon": lon = v

            if lat and lon:
                url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&units=metric&lang=pt_br&appid={API_KEY}"
            else:
                url = f"https://api.openweathermap.org/data/2.5/weather?q={DEFAULT_CITY}&units=metric&lang=pt_br&appid={API_KEY}"

            try:
                r = requests.get(url, timeout=5)
                weather_full = r.json()
                print("📡 DEBUG API:", weather_full)

                weather_data = {
                    "temperature": weather_full["main"]["temp"],
                    "feels_like": weather_full["main"]["feels_like"],
                    "humidity": weather_full["main"]["humidity"],
                    "wind": {
                        "speed": weather_full["wind"]["speed"],
                        "deg": weather_full["wind"].get("deg")
                    },
                    "condition": weather_full["weather"][0]["description"].capitalize(),
                    "icon": weather_full["weather"][0]["icon"]
                }

            except Exception as e:
                print("Erro ao buscar OpenWeather:", e)
                weather_full = {}
                weather_data = {
                    "temperature": None,
                    "feels_like": None,
                    "humidity": None,
                    "wind": {"speed": None, "deg": None},
                    "condition": "Erro ao buscar API",
                    "icon": None
                }

            response_data = {
                "weather": weather_data,
                "raw_api": weather_full,
                "ipv6Cliente": addr[0],
                "latency": str(round(time.time() % 100, 2)),
                "totalRequests": state["requests"],
                "hostname": socket.gethostname(),
                "horaServidor": time.strftime("%H:%M:%S")
            }

            body = json.dumps(response_data, indent=2).encode('utf-8')
            headers = (
                "HTTP/1.1 200 OK\r\n"
                "Content-Type: application/json\r\n"
                f"Content-Length: {len(body)}\r\n"
                "Connection: close\r\n\r\n"
            ).encode('utf-8')

            conn.sendall(headers + body)
            conn.close()
            continue

        if path == '/':
            path = '/index.html'
        filepath = os.path.join(WWW_DIR, path.lstrip('/'))
        if os.path.exists(filepath):
            with open(filepath, 'rb') as f:
                content = f.read()
            ext = os.path.splitext(filepath)[1]
            ctype = {
                '.html': 'text/html',
                '.css': 'text/css',
                '.js': 'application/javascript',
                '.png': 'image/png'
            }.get(ext, 'application/octet-stream')
            header = (
                "HTTP/1.1 200 OK\r\n"
                f"Content-Type: {ctype}; charset=utf-8\r\n"
                f"Content-Length: {len(content)}\r\n"
                "Connection: close\r\n\r\n"
            ).encode('utf-8')
            conn.sendall(header + content)
        else:
            conn.sendall(b"HTTP/1.1 404 NOT FOUND\r\nContent-Type: text/plain\r\n\r\nArquivo nao encontrado.")

    except Exception as e:
        print("Erro:", e)
    finally:
        if conn:
            conn.close()
