# pairs from lounge.py -> one see-through picture. Put any table colour behind it: colour x light + shine.
import sys, numpy as np
from PIL import Image
def pair(what,mode,wood,d='r2'):
    w,b=[np.asarray(Image.open(f'{d}/{what}-{mode}-{wood}-{p}.png').convert('RGB'),float)/255 for p in ('white','black')]
    diff=np.clip(w-b,0,1).mean(2)
    top=np.percentile(diff[diff>.25],97); let=np.clip(diff/top,0,1)  # how much of the colour behind shows
    let=np.where(let<.035,0,let); let=np.where(let<.16,let*.5,let)            # away from the cloth keep only a hint of its glow
    if what=='table':                                                          # the lamp's pool of light on the cloth, and no haze on it
        h,w_=let.shape; y,x=np.mgrid[0:h,0:w_]; r=np.hypot((x/w_*390-195)/150,(y/h*844-335)/245); cloth=let>.55
        fall=1-(.42 if mode=='dark' else .13)*np.clip(r,0,1)**1.7; g=np.random.default_rng(1).normal(0,.011,let.shape)
        let=np.where(cloth,np.clip(let/np.median(let[cloth]),.9,1).clip(0,1)*(fall*.975+g),let)
        b=np.where(cloth[...,None],b*.15,b)
    a=1-let; rgb=np.where(a[...,None]>.004,np.clip((b if True else w)/np.maximum(a[...,None],.004),0,1),0)
    return np.dstack([rgb,a])
def over(p,hexc):
    c=np.array([int(hexc[i:i+2],16)/255 for i in (1,3,5)]); a=p[...,3:]; return Image.fromarray((np.clip(p[...,:3]*a+c*(1-a),0,1)*255).astype('uint8'))
def save(p,path,q=82): Image.fromarray((p*255).round().astype('uint8'),'RGBA').save(path,quality=q,alpha_quality=90,method=6)
