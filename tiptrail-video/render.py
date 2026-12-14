from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,base64,sys
from PIL import Image
from io import BytesIO
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--allow-file-access-from-files','--disable-accelerated-2d-canvas'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.goto((root/'index.html').as_uri())
 def frame(f):
  return base64.b64decode(p.evaluate("async f=>{await draw(f);return c.toDataURL('image/jpeg',.952).split(',')[1]}",f))
 if 'review' in sys.argv:
  sheet=Image.new('RGB',(1440,270*10))
  for i,t in enumerate([1,2,4,6,8,10,13,16,21,23,26,32,34,37,39,41,44,52,97,110,153,157,159,162,164,168,170,172,175,177]):
   im=Image.open(BytesIO(frame(t*30)));sheet.paste(im.resize((480,270)),(i%3*480,i//3*270))
  sheet.save('out/review.jpg',quality=94)
 else:
  proc=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -framerate 30 -c:v mjpeg -i pipe:0 -f lavfi -i anullsrc=r=48000:cl=stereo -t 178 -c:v libx264 -preset veryfast -threads 5 -crf 16 -pix_fmt yuv420p -c:a aac -movflags +faststart out/final.mp4'.split(),stdin=subprocess.PIPE)
  for f in range(5340):
   proc.stdin.write(frame(f))
   if f%300==0:print(f,flush=True)
  proc.stdin.close()
  assert proc.wait()==0
 b.close()
