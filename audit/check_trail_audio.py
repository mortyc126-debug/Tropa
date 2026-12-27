"""Decode the shipped sounds and render dry contacts through the game's mix."""
from pathlib import Path
import array
import math
import shutil
import sys
import tempfile
import wave

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'engine'))
from offline import pack

RENDER = """async()=>{
 const {SND,SX,soundInit,sndExtraInit,trailMaterials,trailMotion,R}=__SB;
 const kinds=Object.keys(trailMaterials),sr=32000;
 const ctx=new OfflineAudioContext(1,(2*kinds.length+1)*sr,sr);
 await soundInit(ctx);
 await sndExtraInit();
 if(!SX.ready||!SND.ready)throw Error('Missing audio assets');
 const names=Object.keys({...SND.buf,...SX.buf});
 SND.master.gain.value=1.6;
 R.gk='walk';R.stepN=0;
 for(const [i,kind] of kinds.entries()){
   R.foot=true;
   for(let j=0;j<3;j++){
     window.mixTime=i*2+.05+j*.32;
     R.stepN++;
     trailMotion(1/60,0,kind);
   }
   R.foot=false;
   for(let j=0;j<45;j++){
     window.mixTime=i*2+1+j/60;
     trailMotion(1/60,1,kind);
   }
 }
 const out=await ctx.startRendering(),f=out.getChannelData(0);
 return {names,kinds,sr,samples:Array.from(f,x=>Math.round(x*32767))};
}"""


def main():
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'game.html'
        pack(path)
        html=path.read_text().replace('window.__SB = {',
            'window.__SB = {SX,soundInit,sndExtraInit,trailMaterials,trailMotion,')
        html=html.replace('const nowA=()=>SND.ctx.currentTime;', 'const nowA=()=>window.mixTime;')
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
            page=browser.new_page()
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html'))
            page.add_init_script('window.__SKETCH=true;window.mixTime=0;')
            page.goto('http://localhost/index.html',timeout=150000)
            result=page.evaluate(RENDER)
            assert not errors,errors
            browser.close()
    files={p.stem for p in (ROOT/'Осенняя тропа (2)'/'snd').glob('*.mp3')}
    assert files.issubset(result['names']),files-set(result['names'])
    sr=result['sr']
    pcm=array.array('h',map(int,result['samples']))
    assert max(map(abs,pcm))<32000
    for i,name in enumerate(result['kinds']):
        levels=[]
        for j in (2*i,2*i+1):
            segment=pcm[j*sr:(j+1)*sr]
            rms=math.sqrt(sum(v*v for v in segment)/sr)
            assert rms>1,(name,j,rms)
            levels.append(round(20*math.log10(rms/32767),1))
        print(name,*levels)
    if len(sys.argv)>1:
        with wave.open(sys.argv[1],'wb') as out:
            out.setparams((1,2,sr,0,'NONE',''))
            out.writeframes(pcm.tobytes())


if __name__=='__main__':
    main()
