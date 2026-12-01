'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

for (const file of ['src/index.template.html','random-picker.html']) {
  const html = fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: removed Show commentary is absent from Help in JA and EN`,()=>{
    assert.doesNotMatch(html, /data-i18n="helpNoteShow"/);
    assert.doesNotMatch(html, /helpNoteShow:/);
    assert.match(html, /wheelStyleDeluxe: 'ドパガキ'/);
    assert.match(html, /wheelStyleDeluxe: 'Dopa-Gaki'/);
  });
  test(`${file}: Pick buttons show a recognizable five-pip die instead of shuffle arrows`,()=>{
    const button=html.match(/<button class="mode-button"[^>]*data-mode="pick"[^>]*>[\s\S]*?<\/button>/)?.[0];
    assert.ok(button, 'Pick tab exists');
    assert.match(button, /<rect x="3\.5" y="3\.5" width="17" height="17"/);
    assert.equal((button.match(/<circle /g)||[]).length,5,'five visible pips');
    assert.doesNotMatch(button,/M5 7h4l7 10h3/);
  });
  test(`${file}: Show stage has a visible stop, reveal, and reduced-motion fallbacks`,()=>{
    for (const item of ['class="dopa-finale"','dopa-stop-label','class="deluxe-flash"','show-marquee','show-result','prefers-reduced-motion: reduce']) assert.ok(html.includes(item),item);
    assert.match(html, /dialog\.classList\.add\('suspense'\)/);
    assert.match(html, /setTimeout\(finishSpin,420\)/);
  });
}

const {fixture} = require('./app-harness.cjs');
test('The stop angle may land anywhere inside the preselected segment, not just its center',()=>{
  const f=fixture();
  for (const count of [1,2,3,7,50,200]) {
    const sector=360/count;
    for (const selectedIndex of [0,Math.floor(count/2),count-1]) {
      for (const roll of [0,1200,4200,7200,8400]) {
        const angle=f.api.wheelStopAngle(selectedIndex,count,roll);
        assert.ok(angle>selectedIndex*sector+sector*.079,
          `stop too near start: count=${count} index=${selectedIndex}`);
        assert.ok(angle<(selectedIndex+1)*sector-sector*.079,
          `stop too near end: count=${count} index=${selectedIndex}`);
        const actualIndex=Math.floor((angle%360)/sector);
        assert.equal(actualIndex,selectedIndex,'pointer indicates the selected segment');
      }
    }
  }
  assert.notEqual(f.api.wheelStopAngle(0,5,0),f.api.wheelStopAngle(0,5,8400),
    'different randomness changes the stopping point');
});

for (const file of ['src/index.template.html','random-picker.html']) {
  const html = fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: Dopa-Gaki stage effects and audio stay scoped to the optional presentation`,()=>{
    assert.match(html,/\.deluxe-wheel\.revealed \.show-result \{[\s\S]*?animation: dopa-card-impact/);
    assert.match(html,/function playShowFanfare\(\)/);
    assert.match(html,/if \(!state\.wheelSound \|\| matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\) return;/);
    assert.match(html,/addEventListener\('close', \(\) => \{\s*stopShowAudio\(\);/);
    assert.match(html,/wheelSound: false/);
    assert.match(html,/const selected=available\[secureRandomInt\(available\.length\)\];/);
    assert.match(html,/\.deluxe-wheel\.revealed \.show-result \.presentation-label \{animation:none;\}/);
  });
}

for (const file of ['src/index.template.html','random-picker.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: Dopa-Gaki stadium has bounded stage phases and decorative fireworks`,()=>{
    for (const phase of ['countdown','spin','suspense']) assert.ok(html.includes("dialog.dataset.dopaPhase='"+phase+"'"));
    assert.ok(html.includes('delete dialog.dataset.dopaPhase;'));
    assert.ok(html.includes("delete $('#presentationDialog').dataset.dopaPhase;"));
    assert.match(html,/class="dopa-scene" aria-hidden="true"/);
    assert.match(html,/launchDopaFireworks\(root,onPhone\)/);
    assert.match(html,/animation:dopa-firework 1\.65s/);
    assert.match(html,/\.dopa-fireworks \{display:none!important;\}/);
  });
}

for (const file of ['src/index.template.html','random-picker.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: Dopa-Gaki uses bounded synthesized score and a shared output bus`,()=>{
    for(const name of ['playShowSpinScore','playShowCountdown','showBrass','showKick','showSnare','playShowNoise']) assert.ok(html.includes('function '+name+'('));
    assert.match(html,/createDynamicsCompressor\(\)/);
    assert.match(html,/compressor\.connect\(output\); output\.connect\(ctx\.destination\)/);
    assert.match(html,/gain\.connect\(showAudioBus\)/);
    assert.doesNotMatch(html,/gain\.connect\(showAudioContext\.destination\)/);
    assert.match(html,/beat<13/);
    assert.match(html,/stopShowAudio\(\);\s*playShowFanfare\(\);/);
    assert.match(html,/if\(!state\.wheelSound\) stopShowAudio\(\)/);
    assert.match(html,/visibilitychange',\(\)=>\{if\(document\.hidden\) stopShowAudio\(\);\}/);
  });
}

for (const file of ['src/index.template.html','random-picker.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: cabinet stage uses real deceleration and finite shockwaves`,()=>{
    assert.match(html,/const brakeRotation=finalRotation-135/);
    assert.match(html,/dialog.dataset.dopaPhase='slowdown'/);
    assert.match(html,/setTimeout\(afterWheelStops,2200\)/);
    assert.match(html,/new DOMMatrixReadOnly/);
    assert.match(html,/now-lastTick>=95/);
    assert.match(html,/launchDopaShockwave\('stop'\)/);
    assert.match(html,/launchDopaShockwave\('reveal'\)/);
    assert.match(html,/\['#ffe29b',0,920,13\],\['#e65326',220,980,15\]/);
  });
}

for(const file of ['src/index.template.html','random-picker.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: finale removes gauge and opaque curtain`,()=>{
    assert.doesNotMatch(html,/dopa-meter|deluxeCurtain/);
    assert.match(html,/class="dopa-finale" aria-hidden="true"/);
    assert.match(html,/stopLabel\.textContent=t\('deluxeStopped'\)/);
    assert.match(html,/setTimeout\(finishSpin,420\)/);
  });
}

for(const file of ['src/index.template.html','random-picker.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: finite mechanical impact accents`,()=>{
    assert.match(html,/class="dopa-crown" aria-hidden="true"/);
    assert.match(html,/const count=phase==='stop'\?12:/);
    assert.match(html,/\.dopa-blast-ray \{/);
    assert.match(html,/animation:dopa-blast-ray 1\.05s/);
    assert.match(html,/\.dopa-sunburst \{display:none!important;\}/);
  });
}

for(const file of ['src/index.template.html','random-picker.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  test(`${file}: Dopa-Gaki cabinet has an independent LCD and control deck`,()=>{
    assert.match(html,/class="dopa-cabinet" aria-hidden="true"><svg/);
    assert.match(html,/class="cabinet-lamp"/);
    assert.match(html,/status\.className='dopa-lcd-status'/);
    assert.match(html,/\.deluxe-wheel \.presentation-content \{[\s\S]*?border:/);
  });
}
