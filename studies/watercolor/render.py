"""Small independent pigment-on-paper composition studies, seed 42."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
from PIL import Image, ImageDraw

W,H=800,480
Y,X=np.mgrid[:H,:W]
rng=np.random.default_rng(42)
def noise(radius):
    field=gaussian_filter(rng.normal(size=(H,W)),radius)
    return field/(field.std()+1e-8)
tooth=noise(.8); pools=noise(17); fibres=noise(2)
paper=np.array([250,247,235.])/255
inks={'sea':[.88,.37,.24],'cobalt':[1.45,.76,.26],'ochre':[.10,.43,1.15],
      'oxide':[.17,1.08,1.33],'indigo':[1.95,1.57,.94],'green':[1.04,.57,1.13]}
def sheet():
    return np.zeros((H,W,3))
def wash(image,points,ink,load,wet=0,slant=0):
    mask=Image.new('L',(W,H));ImageDraw.Draw(mask).polygon(points,fill=255)
    rough=(.55+wet*1.35)*np.clip(.65+.58*pools,.12,1.7)
    offset=[Y+rough*noise(3)+.35*fibres,X+rough*noise(4)]
    mask=map_coordinates(np.asarray(mask,dtype=float)/255,offset,order=1,mode='nearest')
    distance=distance_transform_edt(mask>.5)
    # Wet contact is local. The remaining segment retains a cut edge.
    bleed=wet*np.clip(.4+.4*pools,0,1)
    body=mask*(1-bleed)+gaussian_filter(mask,3.4)*bleed
    x0=min(p[0] for p in points);x1=max(p[0] for p in points)
    along=np.clip((X-x0)/max(1,x1-x0),0,1)
    grad=.22+.86*(along if slant else 1-along)
    stain=body*np.maximum(.08,grad+.14*pools+.09*noise(7))
    tide=mask*np.exp(-distance/1.6)*np.clip(.1+.43*noise(13),0,.8)
    skipped=np.clip((tooth-1.0)*.9,0,.88)*np.clip((.75-grad)*2,0,1)
    image+=load*(stain*(1-skipped)*(1+.065*tooth)+tide)[...,None]*inks[ink]
def save(im,name):
    reflect=paper*np.exp(-im)
    Image.fromarray(np.uint8(255*np.clip(reflect,0,1))).save(Path(__file__).parent/(name+'.png'))
# Boats implied by unpainted sails. Long horizontal strokes supply water.
im=sheet()
wash(im,[(65,299),(173,285),(295,292),(345,280),(476,286),(630,279),(752,287),(580,297),(399,298),(300,307),(186,302)],'sea',.7,.7)
wash(im,[(247,284),(302,249),(346,145),(338,241),(329,278)],'cobalt',.9,.15)
wash(im,[(354,139),(372,231),(416,265),(353,249)],'ochre',.75,.3,1)
wash(im,[(233,278),(294,284),(356,280),(428,267),(398,285),(310,299),(267,295)],'indigo',1.45)
wash(im,[(290,307),(367,299),(413,297),(385,306),(343,309),(314,319),(264,322)],'cobalt',.77,.9)
wash(im,[(388,255),(397,246),(402,251),(402,263),(420,266),(393,269)],'oxide',1.2)
wash(im,[(123,334),(252,322),(298,324),(243,331),(223,330)],'sea',.68,.1)
save(im,'Przeswit')
# A channel of paper separates complementary rock faces.
im=sheet()
wash(im,[(94,67),(250,88),(338,130),(355,172),(414,193),(362,194),(311,173),(278,203),(234,195),(173,145)],'ochre',.85,.85)
wash(im,[(123,92),(246,113),(318,151),(274,151),(259,181),(223,158),(218,138)],'oxide',.95,.25)
wash(im,[(136,97),(226,130),(246,143),(231,173),(206,153)],'indigo',.7,.45)
wash(im,[(665,171),(589,194),(511,248),(468,247),(427,293),(405,342),(342,383),(418,368),(470,327),(503,301),(547,290),(602,235)],'cobalt',1,.75,1)
wash(im,[(593,205),(524,268),(469,285),(437,332),(405,349),(421,316),(461,261),(495,257)],'indigo',1,.1)
wash(im,[(338,207),(364,211),(350,218),(328,216)],'oxide',.65)
save(im,'Przelom')
# Upright reeds, broken pressure at the tips, and a lateral reflection.
im=sheet()
wash(im,[(274,366),(293,320),(303,229),(294,161),(312,213),(318,287),(304,340)],'green',.76,.7)
wash(im,[(280,363),(335,283),(387,143),(408,97),(380,212),(341,298)],'ochre',.97,.22)
wash(im,[(292,363),(360,311),(431,189),(453,179),(414,261),(350,333)],'green',.9,.4)
wash(im,[(298,361),(362,262),(379,187),(372,274),(335,337)],'indigo',1.08,.08)
wash(im,[(242,365),(314,351),(414,337),(547,344),(445,348),(382,365),(332,362),(271,375)],'sea',.73,.9)
wash(im,[(369,196),(381,143),(392,134),(390,160)],'oxide',1.1)
save(im,'Trzciny')
