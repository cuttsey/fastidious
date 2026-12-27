from PIL import Image, ImageFilter
import numpy as np, json
E='/home/user/fastidious/examples/exposure/site/media/'
W=1950; a=Image.open('raw/parts.jpg').convert('RGB'); b=Image.open('raw/flat.jpg').convert('RGB'); h=round(W*b.height/b.width); y0,y1=round(h*.2),round(h*.9)
a=np.asarray(a.resize((W,h),Image.LANCZOS).crop((0,y0,W,y1))).astype(int); b=b.resize((W,h),Image.LANCZOS).crop((0,y0,W,y1)); H=b.height
C=dict(fridge=[(255,0,0)],washer=[(0,255,0)],kettle=[(255,255,0)],tv=[(255,0,255),(150,0,190)],lamp=[(0,255,255)],router=[(255,128,0)],laptop=[(255,255,255),(190,190,200)],fan=[(128,255,0)])
box=dict(fridge=(.12,.20),washer=(.17,.25),kettle=(.19,.24),tv=(.31,.385),lamp=(.505,.56),router=(.37,.42),laptop=(.65,.72),fan=(.70,.755)); out={}
bright=a.max(2)>70; xx=np.arange(W)[None,:]/W
keys=list(C); d=np.stack([np.min([np.abs(a-np.array(c)).sum(2) for c in C[k]],0) for k in keys]); win=d.argmin(0)
for i,k in enumerate(keys):
    m=(win==i)&bright&(xx>box[k][0])&(xx<box[k][1])
    im=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)); M=np.asarray(im); ys,xs=np.where(M>60); t=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3)
    c=b.copy(); c.putalpha(im); c.crop(t).save(E+f'off-{k}.webp',quality=86); out[k]=[round(v,3) for v in(t[0]/W*100,t[1]/H*100,(t[2]-t[0])/W*100,(t[3]-t[1])/H*100)]
print(json.dumps(out),H/W)
