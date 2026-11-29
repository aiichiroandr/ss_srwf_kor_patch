import test from 'node:test';
import assert from 'node:assert/strict';
import {isNightlyFieldEditAllowed as allowed} from '../assets/nightly-migration.mjs';

test('Nightly numeric edits respect both storage width and on-screen width',()=>{
 assert.equal(allowed('unit','hp',65535,3000),true);
 assert.equal(allowed('unit','hp',65536,3000),false);
 assert.equal(allowed('unit','hp',-1,3000),false);
 assert.equal(allowed('unit','en',1000,80),false);
 assert.equal(allowed('pilot','atk',256,100),false);
 assert.equal(allowed('weapon','attack',10000,1100),false);
 assert.equal(allowed('weapon','hit',-100,0),false);
 assert.equal(allowed('weapon','ammo',0,4),false);
 assert.equal(allowed('weapon','postMove',0,true),false);
 assert.equal(allowed('weapon','postMove',false,true),true);
 assert.equal(allowed('unit','ability1',0,0),false);
});
