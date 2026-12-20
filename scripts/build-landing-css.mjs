// Joins the stylesheets a page uses into one file, in the same order, so the browser makes one request instead of about twenty.
// The source files stay as they are (other pages still use them). Run `node scripts/build-landing-css.mjs` after editing any of them.
import fs from 'node:fs';
const bundles={
 'css/landing.bundle.css':['style','polish','account','account-v2','mood-orb','studio','site-interactions','mobile','skeleton','hover-fx','transitions','pill-home','premium','no-numbers','popup-blur','btn-motion','tool-explainer','landing','home-mcp'],
 'css/maya-mcp.bundle.css':['style','studio','account','account-v2','mood-orb','site-interactions','mobile','scroll-fx','pill-drop','hover-fx','transitions','skeleton','pill-home','billing-reveal','premium','maya-mcp','coffee','no-numbers',['touch-feel','(hover:none) and (pointer:coarse)'],'popup-blur','btn-motion'],
 'css/pdf-and-image.bundle.css':['style','studio','account','account-v2','mood-orb','site-interactions','mobile','scroll-fx','pill-drop','hover-fx','transitions','skeleton','pill-home','billing-reveal','premium','pdf-and-image','no-numbers',['touch-feel','(hover:none) and (pointer:coarse)'],'popup-blur','btn-motion']
};
for(const [out,files] of Object.entries(bundles)){
 const text=files.map(f=>{const [n,media]=Array.isArray(f)?f:[f];
  let css=fs.readFileSync(`css/${n}.css`,'utf8').replace(/^\uFEFF/,'').trimEnd();
  /* a browser quietly closes a block that is still open at the end of a file; in one joined file it would swallow the next file, so close it here */
  const bare=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'');
  const open=(bare.match(/\{/g)||[]).length-(bare.match(/\}/g)||[]).length;
  if(open>0)css+='\n'+'}'.repeat(open);
  return `/* ${n}.css */\n`+(media?`@media ${media}{\n${css}\n}`:css);}).join('\n');
 fs.writeFileSync(out,text+'\n');console.log(out,(text.length/1024).toFixed(0)+'KB from',files.length,'files');
}
