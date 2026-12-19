import {build} from 'esbuild'
import {cp,copyFile,writeFile} from 'node:fs/promises'
for(const dir of ['docs','dist']){
 await cp('public',dir,{recursive:true})
 await copyFile('app/globals.css',dir+'/style.css')
 await build({entryPoints:['app/index.jsx'],jsx:'automatic',bundle:true,minify:true,define:{DEMO:String(dir==='docs')},outfile:dir+'/main.js',legalComments:'inline'})
}
await writeFile('docs/.nojekyll','')
