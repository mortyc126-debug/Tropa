import base64,json,pathlib
p=pathlib.Path
images={f.stem:'data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode() for f in p('assets').glob('*.jpg') if 'gravel_road' not in f.name}
sounds={f.stem:'data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode() for f in p('assets').glob('*.mp3')}
html=p('ui.html').read_text().replace('/*LIB*/',p('three.min.js').read_text()).replace('/*LICENSE*/',p('LICENSE').read_text()).replace('/*ASSETS*/',json.dumps(images)+'; const sounds='+json.dumps(sounds)).replace('/*SCENE*/','\n'.join(p(f+'.js').read_text() for f in ['scene','mine','forest','play']))
p('../Tropa-3D.html').write_text(html)
