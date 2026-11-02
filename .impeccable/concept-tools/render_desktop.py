from pathlib import Path
import subprocess, json, hashlib

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'concepts' / 'homepage-v1'
OUT.mkdir(parents=True, exist_ok=True)
CLI = r'C:\Program Files\PhotoCraft\photocraft-cli.exe'
SOURCE = Path(r'C:\Users\hatim\Desktop\landingpage-smartt.png')
INK, BLUE, MIST = '#161F38', '#5166A6', '#D9D7F0'

def text(s, x, y, size=30, font='MiSans Latin', style='Regular', color=INK, align='left', name=None):
    return ('type.create', dict(text=s, x=x, y=y, size=size, font=font, fontStyle=style,
             color=color, align=align, name=name or s.replace('\n',' ')[:55]))

def rect(x,y,w,h,fill,name,r=0):
    return ('shape.create',dict(kind='roundedRect' if r else 'rect',rect=[x,y,w,h],radii=r,fill=fill,name=name))

def header():
    return [
      text('SMARTT',112,134,108,'Six Caps',name='Brand / Six Caps Regular'),
      text('2027',302,103,36,style='Medium'),
      text('École thématique',302,144,25),
      text('L’école',1470,111,30,style='Medium'),
      text('Programme',1658,111,30,style='Medium'),
      text('Intervenants',1896,111,30,style='Medium'),
      text('FR / EN',2190,111,28,style='Medium'),
      rect(2356,61,284,76,BLUE,'Primary application action',8),
      text('Candidater',2498,111,30,style='Medium',color='#F8F8FC',align='center')
    ]

def run(commands, native, source=None, new=None):
    args=[CLI,'run']
    if source: args.append(str(source))
    else: args += ['--new',json.dumps(new,ensure_ascii=False)]
    for cmd,params in commands:
        args += ['--cmd',cmd,'--params',json.dumps(params,ensure_ascii=False)]
    args += ['--out',str(native)]
    result=subprocess.run(args,capture_output=True,text=True,encoding='utf-8')
    if result.returncode: raise RuntimeError(result.stdout+'\n'+result.stderr)
    png=native.with_suffix('.png')
    result=subprocess.run([CLI,'convert',str(native),str(png)],capture_output=True,text=True,encoding='utf-8')
    if result.returncode: raise RuntimeError(result.stdout+'\n'+result.stderr)
    return png

before=hashlib.sha256(SOURCE.read_bytes()).hexdigest()
hero=header()+[
  text('Observer l’eau',112,355,62,style='Semibold'),
  text('depuis l’espace',112,435,62,style='Semibold'),
  text('Télédétection spatiale',116,513,27),
  text('Cycle de l’eau & environnement',116,553,27),
  text('Défiler pour entrer',112,678,28,style='Medium'),
  rect(2280,1424,360,62,'#F8F8FC','Skip introduction',6),
  text('Passer l’introduction',2460,1466,25,style='Medium',align='center')
]
hero_png=run(hero,OUT/'homepage-desktop.pcraft',source=SOURCE)

content=header()+[
 text('Observer l’eau',112,460,144,style='Semibold'),
 text('depuis l’espace.',112,638,144,style='Semibold'),
 text('Comprendre le cycle de l’eau',1790,383,43,style='Medium'),
 text('par l’observation spatiale.',1790,443,43,style='Medium'),
 text('Conférences, interventions d’experts',1790,548,31),
 text('et ateliers pratiques.',1790,594,31),
 rect(112,896,2528,2,MIST,'Quiet section divider'),
 text('Télédétection spatiale',112,1038,43,style='Semibold'),
 text('Données, capteurs et méthodes.',112,1110,31),
 text('Cycle de l’eau',1010,1038,43,style='Semibold'),
 text('Pluie, neige, cours d’eau',1010,1110,31),
 text('et réservoirs.',1010,1158,31),
 text('Ressources & environnement',1810,1038,43,style='Semibold'),
 text('Des observations aux applications.',1810,1110,31),
 text('FST Marrakech · Université Cadi Ayyad · Météo-France · CNES',112,1390,27),
 text('SMARTT 2027',2640,1390,27,style='Medium',align='right')
]
content += [('layer.select',{'name':'Candidater'}),('layer.arrange.bringToFront',{})]
content_png=run(content,OUT/'content-after-light.pcraft',new=dict(width=2752,height=1536,background='white',resolution=72,name='SMARTT / After the light'))
assert hashlib.sha256(SOURCE.read_bytes()).hexdigest()==before
record={'kind':'native PhotoCraft visual concept; no website implementation',
 'source':str(SOURCE),'source_sha256':before,'fonts':['Six Caps / Regular','MiSans Latin / Regular, Medium, Semibold'],
 'outputs':[str(hero_png),str(content_png)],'status':'concept for review'}
(OUT/'desktop-provenance.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(record,ensure_ascii=False,indent=2))
