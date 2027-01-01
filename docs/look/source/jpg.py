from PIL import Image
import glob,os
for f in glob.glob('r/room-*.png')+glob.glob('r/table-*.png')+glob.glob('r/bowl-*.png'):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGB')
    if im.size[0]<500: continue
    im.save(f'site/img/{n}.jpg',quality=84,optimize=True,progressive=True)
def crop(src,cx,cy,k,out):
    im=Image.open(src).convert('RGB'); w,h=im.size; s=w*k; x=w*cx-s/2; y=h*cy-s/2
    im.crop((int(x),int(y),int(x+s),int(y+s))).resize((220,220),Image.LANCZOS).save(out,quality=88)
crop('r/room-terrace-light.png',.775,.60,.36,'site/img/f1.jpg'); crop('r/room-terrace-dark.png',.27,.63,.27,'site/img/f2.jpg')
print(len(glob.glob('site/img/*')),sum(os.path.getsize(x) for x in glob.glob('site/img/*'))//1024,'KB')
