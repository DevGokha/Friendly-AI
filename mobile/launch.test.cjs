const assert=require('node:assert/strict')
const ts=require('typescript')
const fs=require('node:fs')
const exportsForTest={}
new Function('exports',ts.transpileModule(fs.readFileSync('src/launchLayout.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exportsForTest)
let count=0
for(const [w,h] of [[320,480],[360,640],[360,800],[393,852],[412,915],[600,800],[768,1024],[820,1180],[280,560],[320,320]]){
 for(const [x,y] of [[w,h],[h,w]]){
 for(const insets of [[0,0],[50,86],[74,64]]){
 const width=x-insets[0],height=y-insets[1]
 const {wide,size,textWidth,title,caption}=exportsForTest.launchLayout(width,height)
 const textHeight=title*1.65+caption*2.5
 assert.ok((wide?size+textWidth:Math.max(size,textWidth))<=width)
 assert.ok((wide?Math.max(size,textHeight):size+textHeight)+60<=height)
 assert.ok(size*.84*1.11<=size)
 count++
 }
 }
}
console.log(count+' intro layout checks passed')
