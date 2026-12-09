"""Lock the production wavelength, RGB and gamma equations to the 7.2 source."""
import re
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
base = '937001deca3c754764b022acc576ab0b49dbe64f'
original = subprocess.check_output(['git','show',base+':index.html'],cwd=root,text=True)
current = (root/'index.html').read_text()
for pattern in [r'freq\s*=.*?[,;]',r'function wl\(f\).*?(?=function amps)']:
    expected = re.search(pattern,original,re.S).group()
    assert re.search(pattern,current,re.S).group() == expected
print('7.2 frequency, wavelength, RGB and gamma source match')
