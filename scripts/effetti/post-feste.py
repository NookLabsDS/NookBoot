# ornamenti delle schermate: ritagliati e salvati in ui/feste
import os
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../ui/');D=R+'feste/';os.makedirs(D,exist_ok=True);n=0
for k in [k for l in open('tutti.sh') if l.startswith('# feste') for k in l.split()[4:]]:
    if not os.path.exists(f'out/{k}.png'):print('manca',k);continue
    im=Image.open(f'out/{k}.png').convert('RGBA');b=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox();im=im.crop(b);im.thumbnail((480,480),3);im.save(D+k+'.webp',quality=86,method=5,alpha_quality=90);n+=os.path.getsize(D+k+'.webp')
print(n//1024,'KB')
