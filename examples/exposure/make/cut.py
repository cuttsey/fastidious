from PIL import Image, ImageFilter, ImageDraw, ImageChops
import numpy as np
E='/home/user/fastidious/examples/exposure/site/media/'; Image.MAX_IMAGE_PIXELS=None
def save(im,n,q=84): im.save(E+n+'.webp',quality=q,method=5,alpha_quality=88)
def alpha(im,lo=14,hi=228,g=.9):
    a=np.asarray(im.convert('L')).astype(float); a=np.clip((a-lo)/(hi-lo),0,1)**g; return (a*255).astype('uint8')
def white(a): 
    z=np.zeros(a.shape+(4,),'uint8'); z[...,:3]=(244,248,246); z[...,3]=a; return Image.fromarray(z)
info={}
for sheet,names in(('build','flats terrace church gasholder crane block'),('plant','oak fern parsley bare willow hedge')):
    im=Image.open(f'raw/{sheet}.jpg'); W,H=im.size
    for i,n in enumerate(names.split()):
        c=im.crop((i%3*W//3,i//3*H//2,(i%3+1)*W//3,(i//3+1)*H//2)); a=alpha(c)
        ys,xs=np.where(a>40); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
        out=white(a); s=min(1,1100/max(out.size)); out=out.resize((round(out.width*s),round(out.height*s)),Image.LANCZOS); save(out,n)
        # what the sun meets: buildings are solid, whatever their windows look like
        m=np.asarray(out)[...,3]; 
        if n in('flats','terrace','church','block'):
            s2=m>90; top=np.where(s2.any(0),s2.argmax(0),m.shape[0]); m=np.where(np.arange(m.shape[0])[:,None]>=top,255,0).astype('uint8')
        t=Image.fromarray(m).resize((160,round(160*out.height/out.width)),Image.BOX); z=Image.new('RGBA',t.size,(0,0,0,0)); z.putalpha(t); z.save(E+f'm-{n}.webp',lossless=True); info[n]=round(out.width/out.height,3)
w=Image.open('raw/word.jpg'); a=alpha(w,16,215,.75); ys,xs=np.where(a>60); p=20; a=a[ys.min()-p:ys.max()+p,xs.min()-p:xs.max()+p]; o=white(a); info['word']=round(o.width/o.height,3)
save(o.resize((1800,round(1800*o.height/o.width)),Image.LANCZOS),'word',88)
b=np.asarray(Image.fromarray(a).filter(ImageFilter.MaxFilter(9)).resize((520,round(520*o.height/o.width)),Image.LANCZOS)).astype(float); white(np.clip(b*1.5,0,255).astype('uint8')).save(E+'word-s.webp',quality=86)
pa=Image.open('raw/paper.jpg').convert('RGB'); save(pa.resize((2880,1620),Image.LANCZOS),'paper',78); save(pa.resize((1700,956),Image.LANCZOS),'paper-s',74)
v=np.asarray(pa.resize((1280,720),Image.LANCZOS)).astype(float)/255; k=np.clip((v[...,2]-v[...,0])/.42,0,1)[...,None]; l=v.mean(2,keepdims=True); raw=np.array([.80,.83,.50])*(.82+l*.6); save(Image.fromarray((np.clip(v*(1-k)+raw*k,0,1)*255).astype('uint8')),'paper-raw',72)
for n,q in(('flat','flat'),('flatcolour','flat-on')):
    f=Image.open(f'raw/{n}.jpg').convert('RGB'); W,H=f.size; f=f.crop((0,round(H*.2),W,round(H*.9))); save(f.resize((2600,round(2600*f.height/f.width)),Image.LANCZOS),q,82); f.resize((1950,round(1950*f.height/f.width))).save(f'{q}.jpg')
b=Image.open('raw/blank.jpg').convert('RGB'); save(b.resize((2600,round(2600*b.height/b.width)),Image.LANCZOS),'balcony',80); save(b.resize((1400,round(1400*b.height/b.width)),Image.LANCZOS),'balcony-s',76)
print(info)
