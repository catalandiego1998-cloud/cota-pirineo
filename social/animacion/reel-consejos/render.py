import sys,subprocess,threading,http.server,functools,numpy as np,cv2
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
import socket
def pagina(p,port):
    b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:print('ERR',e));g.goto(f'http://127.0.0.1:{port}/'+__import__('os').environ.get('PAGINA','page.html')+'?d='+__import__('os').environ.get('DATOS','datos.json'));g.wait_for_function('window.LISTO',timeout=30000);return b,g
def foto(g,t):
    g.evaluate('t=>seek(t)',t);return cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=94),np.uint8),1)
def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start();port=s.server_port
    with sync_playwright() as p:
        b,g=pagina(p,port)
        if sys.argv[1]=='fotos':
            ts=[float(x) for x in sys.argv[3].split(',')];im=[cv2.resize(foto(g,t),(432,768),interpolation=cv2.INTER_AREA) for t in ts];n=int(sys.argv[4]) if len(sys.argv)>4 else 5
            while len(im)%n:im.append(np.zeros_like(im[0]))
            cv2.imwrite(sys.argv[2],np.vstack([np.hstack(im[i:i+n]) for i in range(0,len(im),n)]))
        else:
            a,z=int(sys.argv[3]),int(sys.argv[4]);cuts=[float(x) for x in sys.argv[5].split(',')]
            f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',sys.argv[2]],stdin=subprocess.PIPE)
            for i in range(a,z):
                t=i/30
                if any(c-.6<t<c+.35 for c in cuts):   # desenfoque de movimiento solo en los cambios
                    ac=np.zeros((1920,1080,3),np.uint16)
                    for k in range(9):ac+=foto(g,t+k/9*.6/30)
                    im=(ac//9).astype(np.uint8);ok,j=cv2.imencode('.jpg',im,[1,95]);f.stdin.write(j.tobytes())
                else:
                    g.evaluate('t=>seek(t)',t);f.stdin.write(g.screenshot(type='jpeg',quality=95))
            f.stdin.close();f.wait()
        b.close()
main()
