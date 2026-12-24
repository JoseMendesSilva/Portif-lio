#!/usr/bin/env python3
"""Privacy-minimal analytics. No cookies, persistent identifiers or stored IPs."""
import base64, datetime as dt, hmac, json, os, sqlite3, threading
from collections import defaultdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
from html import escape

DB=os.environ.get('ANALYTICS_DB','/data/analytics.sqlite3')
USER=os.environ.get('ANALYTICS_USER','admin')
PASSWORD=os.environ.get('ANALYTICS_PASSWORD','')
ORIGIN=os.environ.get('SITE_ORIGIN','https://josemendes.dev.br').rstrip('/')
if not PASSWORD or len(PASSWORD)<16: raise SystemExit('ANALYTICS_PASSWORD must contain at least 16 characters')
os.makedirs(os.path.dirname(DB),exist_ok=True)
conn=sqlite3.connect(DB,check_same_thread=False)
conn.execute('PRAGMA journal_mode=WAL')
conn.execute('CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL, path TEXT NOT NULL, source TEXT NOT NULL, medium TEXT NOT NULL, campaign TEXT NOT NULL)')
conn.execute('CREATE INDEX IF NOT EXISTS events_day ON events(day)')
conn.commit()
lock=threading.Lock()
limits=defaultdict(list)

def clean(v,n=120):
    return ''.join(c for c in str(v)[:n] if c.isprintable() and c not in '<>\\"')

def source_of(ref):
    if not ref: return 'direto/desconhecido'
    try:
        host=(urlparse(ref).hostname or '').lower()
        own=urlparse(ORIGIN).hostname
        if host==own: return 'interno'
        if not host: return 'direto/desconhecido'
        return clean(host,100)
    except ValueError: return 'direto/desconhecido'

class Handler(BaseHTTPRequestHandler):
    def log_message(self,format,*args): pass  # do not print visitor IPs
    def respond(self,code,data,ctype='application/json; charset=utf-8',extra=None):
        self.send_response(code)
        self.send_header('Content-Type',ctype)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        if extra:
            for k,v in extra.items(): self.send_header(k,v)
        self.end_headers()
        if isinstance(data,str):data=data.encode()
        self.wfile.write(data)
    def authorized(self):
        auth=self.headers.get('Authorization','')
        expected='Basic '+base64.b64encode(f'{USER}:{PASSWORD}'.encode()).decode()
        return hmac.compare_digest(auth,expected)
    def do_POST(self):
        if self.path!='/event':return self.respond(404,b'{}')
        if self.headers.get('Origin','').rstrip('/')!=ORIGIN:return self.respond(403,b'{}')
        try:
            n=int(self.headers.get('Content-Length','0'))
            if n<1 or n>2048:return self.respond(413,b'{}')
            data=json.loads(self.rfile.read(n))
            if not isinstance(data,dict):raise ValueError()
            kind=data.get('kind')
            path=data.get('path')
            if kind not in ('pageview','contact'):raise ValueError()
            if not isinstance(path,str) or not path.startswith('/') or path.startswith('//') or len(path)>250:raise ValueError()
            if kind=='contact' and data.get('channel') not in ('email','whatsapp'):raise ValueError()
            agent=self.headers.get('User-Agent','').lower()
            if any(x in agent for x in ('bot','spider','crawler','wget','curl','headless')):return self.respond(204,b'')
            # IP only in volatile memory for abuse control; never persisted
            ip=self.client_address[0];now=dt.datetime.now(dt.timezone.utc).timestamp()
            with lock:
                limits[ip]=[t for t in limits[ip] if now-t<60]
                if len(limits[ip])>=120:return self.respond(429,b'{}')
                limits[ip].append(now)
                if len(limits)>10000:limits.clear()
                src=clean(data.get('utm_source',''),100) or source_of(data.get('referrer',''))
                if kind=='contact':path=path+'#'+data['channel']
                conn.execute('INSERT INTO events(day,kind,path,source,medium,campaign) VALUES(?,?,?,?,?,?)',(
                    dt.datetime.now(dt.timezone.utc).date().isoformat(),kind,clean(path,260),src,
                    clean(data.get('utm_medium',''),80),clean(data.get('utm_campaign',''),100)))
                conn.commit()
            return self.respond(204,b'')
        except (ValueError,TypeError,json.JSONDecodeError):return self.respond(400,b'{}')
    def do_GET(self):
        if self.path=='/health':return self.respond(200,b'{"ok":true}')
        if self.path.split('?')[0]!='/dashboard':return self.respond(404,b'{}')
        if not self.authorized():return self.respond(401,'Autenticação necessária','text/plain; charset=utf-8',{'WWW-Authenticate':'Basic realm="Portfolio analytics"'})
        with lock:
            totals=conn.execute('SELECT kind,COUNT(*) FROM events GROUP BY kind').fetchall()
            days=conn.execute('SELECT day,COUNT(*) FROM events WHERE kind="pageview" GROUP BY day ORDER BY day DESC LIMIT 30').fetchall()
            sources=conn.execute('SELECT source,COUNT(*) FROM events WHERE kind="pageview" GROUP BY source ORDER BY COUNT(*) DESC LIMIT 15').fetchall()
            pages=conn.execute('SELECT path,COUNT(*) FROM events WHERE kind="pageview" GROUP BY path ORDER BY COUNT(*) DESC LIMIT 15').fetchall()
            campaigns=conn.execute('SELECT campaign,COUNT(*) FROM events WHERE campaign!="" GROUP BY campaign ORDER BY COUNT(*) DESC LIMIT 15').fetchall()
        def table(title,rows,heads):
            return '<h2>'+escape(title)+'</h2><table><thead><tr>'+''.join('<th>'+escape(h)+'</th>' for h in heads)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+escape(str(v))+'</td>' for v in row)+'</tr>' for row in rows)+'</tbody></table>'
        html="""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Estatísticas do portfólio</title><style>body{font:16px system-ui;max-width:1000px;margin:3rem auto;padding:0 1rem;background:#101722;color:#eef}table{border-collapse:collapse;width:100%;margin-bottom:2rem}th,td{padding:.7rem;border-bottom:1px solid #384456;text-align:left}h2{margin-top:2rem}</style><h1>Estatísticas do portfólio</h1><p>Contagem de eventos, não de pessoas únicas. Horário UTC. Sem cookies ou IPs armazenados.</p>"""
        html+=table('Totais',totals,['Evento','Total'])+table('Visitas por dia',days,['Dia','Visualizações'])+table('Origem',sources,['Referência','Visualizações'])+table('Páginas',pages,['Página','Visualizações'])+table('Campanhas',campaigns,['UTM campaign','Eventos'])+'</html>'
        return self.respond(200,html,'text/html; charset=utf-8',{'X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'"})

if __name__=='__main__':ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('ANALYTICS_PORT','8080'))),Handler).serve_forever()
