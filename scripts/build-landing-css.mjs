// Joins the stylesheets the landing page (index.html) uses into one file, in the same order, so the browser makes one request instead of 19.
// The source files stay as they are (other pages still use them). Run `node scripts/build-landing-css.mjs` after editing any of them.
import fs from 'node:fs';
const files=['style','polish','account','account-v2','mood-orb','studio','site-interactions','mobile','skeleton','hover-fx','transitions','pill-home','premium','no-numbers','popup-blur','btn-motion','tool-explainer','landing','home-mcp'];
const out=files.map(f=>`/* ${f}.css */\n`+fs.readFileSync(`css/${f}.css`,'utf8').replace(/^﻿/,'').trimEnd()).join('\n');
fs.writeFileSync('css/landing.bundle.css',out+'\n');
console.log('css/landing.bundle.css',(out.length/1024).toFixed(0)+'KB from',files.length,'files');
