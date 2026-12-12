/* 探针：人机路径逐步状态 */
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await app.whenReady();
  const win = new BrowserWindow({ width: 1400, height: 900, show: false, backgroundColor: '#141821' });
  await win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  await wait(900);
  const js = c => win.webContents.executeJavaScript(c);
  const report = async (label) => {
    const s = await js(`(function(){
      var st = KARDS.getState();
      return {
        screen: ['screen-menu','screen-lib','screen-help','screen-setup','screen-deck','screen-game']
          .filter(function(id){ return !document.getElementById(id).classList.contains('hidden'); })[0] || '?',
        setupGoDisabled: document.getElementById('setupGo').disabled,
        deckGoDisabled: document.getElementById('deckGo') ? document.getElementById('deckGo').disabled : 'n/a',
        count: document.getElementById('deckCount') ? document.getElementById('deckCount').textContent : 'n/a',
        hasGame: !!st.G,
        tabs: document.querySelectorAll('.nation-tab').length,
        setupWho: document.getElementById('setupWho') ? document.getElementById('setupWho').textContent : 'n/a'
      };
    })()`);
    console.log('  ' + label.padEnd(22) + JSON.stringify(s));
  };

  await js('document.getElementById("btn-vsai").click()'); await wait(300);
  await report('进入选国家');
  await js('document.querySelector(\'.fpick[data-f="ally"]\').click()'); await wait(200);
  await report('选了 ally');
  await js('document.querySelector(\'.fpick[data-f="axis"]\').click()'); await wait(200);
  await report('选了 axis');
  await js('document.getElementById("setupGo").click()'); await wait(500);
  await report('进入组卡页');
  await js('document.getElementById("deckAuto").click()'); await wait(500);
  await report('自动填满');
  await js('document.getElementById("deckGo").click()'); await wait(800);
  await report('点开始对战');

  app.exit(0);
})();
