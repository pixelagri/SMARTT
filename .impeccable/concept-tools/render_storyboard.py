from pathlib import Path
import subprocess,json,struct

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'concepts'/'homepage-v1'
CLI=r'C:\Program Files\PhotoCraft\photocraft-cli.exe'
INK='#161F38'

def run(args):
    r=subprocess.run([CLI]+args,capture_output=True,text=True,encoding='utf-8')
    if r.returncode: raise RuntimeError(r.stdout+'\n'+r.stderr)

crop=OUT/'keyframes'/'approach-closed.png'
run(['run',r'C:\Users\hatim\Desktop\landingpage-smartt.png','--cmd','image.crop','--params',json.dumps(dict(x=976,y=970,width=800,height=450,targetWidth=1376,targetHeight=774,resample='lanczos')),'--out',str(crop)])

commands=[]
def text(s,x,y,size=27,style='Regular',color=INK):
    commands.append(('type.create',dict(text=s,x=x,y=y,size=size,font='MiSans Latin',fontStyle=style,color=color)))
def rect(x,y,w,h,color,name):
    commands.append(('shape.create',dict(kind='rect',rect=[x,y,w,h],fill=color,name=name)))
def image(file,x,y,w,h):
    data=file.read_bytes()[:24]
    iw,ih=struct.unpack('>II',data[16:24])
    scale=min(w/iw,h/ih)*100
    commands.append(('file.placeEmbedded',dict(path=str(file),fit=False,scale=scale,center=[x+w/2,y+h/2])))

text('Entrer par la lumière',64,89,50,'Semibold')
text('SMARTT 2027 · Concept de défilement · Images clés, pas une animation finale',64,138,25)
panels=[
 ('01 · Arrivée',OUT/'homepage-desktop.png','Le paysage, MARRAKESH et l’identité SMARTT.'),
 ('02 · Approche de Menara',crop,'La caméra se rapproche de la porte centrale.'),
 ('03 · La porte s’ouvre',OUT/'keyframes'/'doorway-light-test.png','Test Higgsfield : deux battants, lumière blanche.'),
 ('04 · La lumière devient la page',OUT/'content-after-light.png','Après le blanc complet, le contenu apparaît.')
]
for n,(title,file,caption) in enumerate(panels):
    x=64+(n%2)*1350
    y=230+(n//2)*960
    text(title,x,y-30,33,'Semibold')
    image(file,x,y,1274,712)
    text(caption,x,y+767,28)

colors=[('Ciel','#AFC4F0'),('Brume','#D9D7F0'),('Bleu SMARTT','#5166A6'),('Encre','#161F38'),('Terre cuite','#D5946C'),('Blanc','#FFFFFF')]
for i,(label,value) in enumerate(colors):
    x=64+i*450
    rect(x,2170,388,52,value,label)
    text(label+'  '+value,x,2268,25)
text('Six Caps : SMARTT / MARRAKESH     ·     MiSans Latin : navigation, titres et lecture',64,2350,29,'Medium')

args=['run','--new',json.dumps(dict(width=2828,height=2410,background='#F8F8FC',resolution=72,name='SMARTT / Storyboard concept'))]
for cmd,params in commands: args+=['--cmd',cmd,'--params',json.dumps(params,ensure_ascii=False)]
native=OUT/'scroll-storyboard.pcraft'
run(args+['--out',str(native)])
run(['convert',str(native),str(OUT/'scroll-storyboard.png')])
print(str(OUT/'scroll-storyboard.png'))
