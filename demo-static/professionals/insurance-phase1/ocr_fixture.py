"""Local Tesseract smoke test. Generated text blocks, not copies of government IDs.
No personal information, no network, no images saved after script returns.
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
import subprocess, tempfile
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font = ImageFont.truetype(FONT, 44)
def fixture(lines):
    im = Image.new('RGB',(980,320),'white')
    d = ImageDraw.Draw(im)
    for i,line in enumerate(lines): d.text((35,25+65*i),line,font=font,fill='black')
    return im
base = fixture(['SYNTHETIC TEST ONLY','ID: 111111111','ISSUED: 01/01/2024','BIRTH: 01/01/1990'])
examples = {'clear':base,'rotated_7deg':base.rotate(7,expand=True,fillcolor='white'),'blurred':base.filter(ImageFilter.GaussianBlur(7)),'cropped':base.crop((0,0,260,320)),'conflicting':fixture(['SYNTHETIC TEST ONLY','ID: 111111111','ID: 222222222','ISSUED: 01/01/2024'])}
with tempfile.TemporaryDirectory() as tmp:
    for key,im in examples.items():
        path=Path(tmp)/f'{key}.png';im.save(path)
        result=subprocess.run(['tesseract',str(path),'stdout','-l','eng','--psm','6'],capture_output=True,text=True,check=True)
        print(f'[{key}]\n{result.stdout.strip()}')
