import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signs, findSign, neighbor } from '../src/signs.js';
import { zodiacFor, starts } from '../src/zodiac-date.js';

for (const [index,sign] of signs.entries()) {
  test(sign.name+' boundary and direct route',()=>{
    const boundary = String(starts[index]).padStart(4,'0');
    const value = '2024-'+boundary.slice(0,2)+'-'+boundary.slice(2);
    const previous = new Date(value+'T00:00:00Z');
    previous.setUTCDate(previous.getUTCDate()-1);
    assert.equal(zodiacFor(value),sign);
    assert.equal(zodiacFor(previous.toISOString().slice(0,10)),neighbor(sign,-1));
    assert.equal(findSign('#sign/'+sign.id),sign);
    assert.equal(neighbor(neighbor(sign,1),-1),sign);
  });
}
test('real calendar dates and year rollover',()=>{
  for (const invalid of ['2023-02-29','2024-02-30','2024-13-01','0000-01-01','',null])
    assert.equal(zodiacFor(invalid),null);
  assert.equal(zodiacFor('2024-02-29').id,'pisces');
  assert.equal(zodiacFor('2025-01-01').id,'capricorn');
  assert.equal(findSign('#sign/unknown'),undefined);
});
