const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('content.js','utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(source.slice(source.indexOf('  const backgroundPalettes'),source.indexOf('  async function openPreview'))+'\nthis.colors = backgroundColors;',sandbox);
test('curated slider yields valid colors throughout light and dark ranges',()=>{
  for(let i=0;i<=1000;i++) {
    const colors=sandbox.colors('tone:'+i);
    assert.equal(colors.length,3);
    colors.forEach(color=>assert.match(color,/^#[0-9a-f]{6}$/));
  }
  assert.deepEqual([...sandbox.colors('tone:0')],['#eee9e3','#f7eee7','#dcdce7']);
  assert.deepEqual([...sandbox.colors('tone:1000')],['#15171d','#242531','#302938']);
});
