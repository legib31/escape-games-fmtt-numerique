import sys
from PIL import Image, ImageDraw
d,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); L=[int(x) for x in sys.argv[4].split(',')]
import os; L=[n for n in L if os.path.exists(f'{d}/i{n:04d}.png')]
im=[Image.open(f'{d}/i{n:04d}.png') for n in L]; w=1920//cols; h=w*9//16; r=-(-len(L)//cols)
c=Image.new('RGB',(w*cols,h*r))
for i,(n,m) in enumerate(zip(L,im)):
    m=m.resize((w,h)); ImageDraw.Draw(m).text((8,6),str(n),fill=(255,255,0)); c.paste(m,((i%cols)*w,(i//cols)*h))
c.save(out)
