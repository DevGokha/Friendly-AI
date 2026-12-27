import {useState} from 'react'
import {FlaskConical} from 'lucide-react'
type Experiment=[string,string,number,number,number,(n:number)=>string]
const exercises:Record<number,Experiment>={
  3:['Compare test sets','Noisy commands out of 100',0,100,20,n=>'With perfect quiet-room accuracy and 50% accuracy in noise, expect '+(100-n/2)+' correct out of 100.'],
  5:['Classify a forecast','Forecast rentals',30,70,50,n=>n>50?'Busy day. The forecast exceeds 50 rentals.':'Quiet day. The forecast is at or below 50.'],
  6:['Predict your trip','Distance in km',0,15,7,n=>'4 minutes + 3 × '+n+' = '+(4+3*n)+' minutes.'],
  8:['Find the nearest group','Visits',0,12,6,n=>'Distance to 2 is '+Math.abs(2-n)+'. Distance to 9 is '+Math.abs(9-n)+'. Choose centre '+(n<=5?2:9)+'.'],
  10:['Try an activation','Input score',-5,5,-2,n=>'ReLU keeps the larger of zero and '+n+'. Output = '+Math.max(n,0)+'.'],
  12:['Feel the cost of an error','Loaves predicted',0,24,16,n=>'Actual sales = 12. Error = '+(n-12)+'. Squared loss = '+(n-12)**2+'.'],
  13:['Take one training step','Gradient',-10,10,6,n=>'Starting weight 2. Subtract 0.1 × '+n+' to get '+(2-.1*n).toFixed(1)+'.'],
  15:['Scan a brightness edge','Second pixel',0,255,90,n=>'First pixel = 20. Response = '+(n-20)+'. '+(n===20?'No change.':n>20?'Brightness rises.':'Brightness falls.')],
  17:['Measure a mask','Marked pixels out of 600',0,600,30,n=>'Visible area marked = '+(100*n/600).toFixed(1)+'%.'],
  19:['Build a count vector','Occurrences of “fast”',0,6,2,n=>'Keep “helpful” once and “slow” absent. Your vector is ['+n+', 1, 0].'],
  23:['Sample a toy chatbot','Random draw from 1 to 100',1,100,42,n=>'1–50 selects tea, 51–80 coffee and 81–100 water. This draw selects '+(n<=50?'tea':n<=80?'coffee':'water')+'.'],
  29:['Compare two prompts','Cost of an invented date in points',0,5,2,n=>'One omission costs 1 point. Prompt A loses '+3*n+' points and B loses 1. Lower is better.'],
  31:['Mix two values','Weight on ball (%)',0,100,80,n=>'Dog receives '+(100-n)+'%. The combined value is '+(5+5*n/100).toFixed(2)+'.'],
  32:['Make room for documents','Tokens reserved for reply',0,1200,400,n=>'2,000 minus 800 for instructions and history minus '+n+' leaves '+(1200-n)+' tokens for sources.'],
  39:['Change the retrieval depth','Number of hits kept',1,4,3,n=>'Hits: '+['A','B','C','D'].slice(0,n).join(', ')+'. Recall = '+(n===4?100:n>=2?50:0)+'%. Relevant sources are B and D.'],
  42:['Enforce a search budget','Searches already used',0,3,2,n=>n===3?'No searches left. Report the evidence and any gaps.':(3-n)+' searches left. Stop earlier if the room is confirmed.'],
  45:['Reorder recommendations','Photography points',1,5,1,n=>'Camera: '+(2+n)+'. Portraits: '+n+'. Assembly: 2. '+(n>2?'Portraits outrank assembly.':n===2?'Portraits and assembly tie.':'Assembly outranks portraits.')],
  48:['Measure defect recall','Defects found out of 20',0,20,18,n=>'Recall = '+n*5+'%. '+(n>=17?'Meets':'Falls below')+' the 85% requirement.']
}
export default function Practice({order}:{order:number}){
 const example=exercises[order]
 const [value,setValue]=useState(example?.[4]??0)
 if(!example)return null
 const [title,label,min,max,,explain]=example
 return <aside><h2><FlaskConical/>{title}</h2><label>{label} <b>{value}</b><input type="range" min={min} max={max} value={value} onChange={e=>setValue(+e.target.value)}/></label><p aria-live="polite">{explain(value)}</p></aside>
}
