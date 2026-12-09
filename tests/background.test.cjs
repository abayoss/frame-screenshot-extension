const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
function setup({existing = false, switched = false, fail = false} = {}) {
  const calls = []; let click;
  const chrome = {
    action: {
      onClicked:{addListener(fn){click=fn;}},
      setBadgeText:async x => calls.push(['badge',x]),
      setBadgeBackgroundColor:async () => {}, setTitle:async () => {}
    },
    scripting:{executeScript:async x => {
      calls.push(['inject',x]);
      if (fail) throw new Error('Restricted page');
      return [{result:existing}];
    }},
    tabs:{captureVisibleTab:async () => {calls.push(['capture']);return 'data:image/png;base64,test';},
      query:async () => [{id:switched ? 2 : 1}],
      sendMessage:async (id,message) => calls.push(['message',id,message])}
  };
  vm.runInNewContext(fs.readFileSync('background.js','utf8'),{chrome,console:{warn(){}}});
  return {calls,click:()=>click({id:1,windowId:1})};
}
test('captures before injecting preview and sends captured image',async()=>{
  const s=setup(); await s.click();
  assert.deepEqual(s.calls.map(x=>x[0]),['inject','capture','inject','message','badge']);
  assert.equal(s.calls[3][2].type,'FRAME_CAPTURE');
});
test('existing preview closes without recapture',async()=>{
  const s=setup({existing:true});await s.click();assert.equal(s.calls.length,1);
});
test('tab switch discards screenshot instead of sending it to wrong tab',async()=>{
  const s=setup({switched:true});await s.click();assert.ok(!s.calls.some(x=>x[0]==='message'));
});
test('restricted pages display failure badge',async()=>{
  const s=setup({fail:true});await s.click();assert.equal(s.calls.at(-1)[1].text,'!');
});
test('simultaneous triggers do not capture twice',async()=>{
  const s=setup();await Promise.all([s.click(),s.click()]);assert.equal(s.calls.filter(x=>x[0]==='capture').length,1);
});
