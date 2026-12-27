import http.server,threading
server=http.server.ThreadingHTTPServer(("127.0.0.1",8213),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
import base64,subprocess,sys
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
p=browser.new_page()
p.on('pageerror',lambda e:print(e.stack,flush=True))
p.on('console',lambda m:print(m.text[:500],flush=True) if m.type=='error' else None)
p.goto('http://127.0.0.1:8213/?bake')
def get(s):return base64.b64decode(p.evaluate(s))
if len(sys.argv)==1:
 for i,s in enumerate(['test(0,0,0)','test(1,.38,0)','test(1,0,1)']):open('/tmp/a%d.jpg'%i,'wb').write(get(s))
else:
 import os
 os.makedirs("poses",exist_ok=True)
 import time
 p.wait_for_function('!!window.actor')
 for lane in [3,0,2,1]:
  for j in range(-37 if lane==3 else -25,38 if lane==3 else 26):
   open(f'poses/{lane}_{j}.png','wb').write(get(f'cycle({lane},{j})'))
  print(lane,time.time(),flush=True)
 open('Runner.glb','wb').write(get('model()'))
browser.close()
pw.stop()
