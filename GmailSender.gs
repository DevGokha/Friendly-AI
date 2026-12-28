// Run initializeSender once in a private Google Apps Script project.
// Store the resulting Script Property MAIL_SECRET in the Worker secret store.
function initializeSender(){
 const props=PropertiesService.getScriptProperties()
 if(!props.getProperty('MAIL_SECRET'))props.setProperty('MAIL_SECRET',Utilities.getUuid()+Utilities.getUuid())
 MailApp.getRemainingDailyQuota()
}
function doPost(e){
 const reject=()=>ContentService.createTextOutput('unavailable')
 try{
  const payload=JSON.parse(e.postData.contents)
  const secret=PropertiesService.getScriptProperties().getProperty('MAIL_SECRET')
  if(!secret||payload.secret!==secret||typeof payload.email!=='string'||payload.email.length>72||!/^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/.test(payload.email)||typeof payload.code!=='string'||!/^\d{6}$/.test(payload.code))return reject()
  if(MailApp.getRemainingDailyQuota()<1)return reject()
  MailApp.sendEmail(payload.email,'Your Friendly AI sign-in code','Your code is '+payload.code+'. It expires in five minutes. Do not share it. If you did not request this code, ignore this message.',{name:'Friendly AI'})
  return ContentService.createTextOutput('sent')
 }catch(err){return reject()}
}
