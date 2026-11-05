import test from 'node:test';
import assert from 'node:assert/strict';
import {appleBrowser,recordingMime} from '../src/platform.js';
test('Apple detection includes iPad desktop mode, excludes Chrome Mac',()=>{
 for(const nav of [{userAgent:'iPhone AppleWebKit CriOS',platform:'iPhone',maxTouchPoints:5},{userAgent:'Macintosh AppleWebKit Safari',platform:'MacIntel',maxTouchPoints:5},{userAgent:'Macintosh AppleWebKit Safari',platform:'MacIntel',maxTouchPoints:0}])assert.equal(appleBrowser(nav),true);
 assert.equal(appleBrowser({userAgent:'Macintosh AppleWebKit Chrome/130',platform:'MacIntel',maxTouchPoints:0}),false);
 assert.equal(appleBrowser({userAgent:'Android AppleWebKit Chrome/130',platform:'Linux',maxTouchPoints:5}),false);
});
test('MP4 preference, WebM fallback and unsupported recording',()=>{
 const all={isTypeSupported:()=>true};assert.ok(recordingMime(all,true).startsWith('video/mp4'));
 assert.ok(recordingMime(all,false).startsWith('video/webm'));
 assert.equal(recordingMime({isTypeSupported:t=>t==='video/mp4'},false),'video/mp4');
 assert.equal(recordingMime({isTypeSupported:()=>false},true),null);
 assert.equal(recordingMime(null,true),null);
});
