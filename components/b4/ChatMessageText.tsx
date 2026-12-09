import {Fragment} from "react";

// Only paragraphs, lists, and bold text are supported. HTML and links stay literal.
export function capitalizeDisplayText(text: string): string {
 return text.replace(/^(\s*(?:\*\*)?)(?!https?:\/\/)(\p{Ll})/u, (_, prefix: string, letter: string) =>
  prefix + letter.toLocaleUpperCase("id-ID"));
}

function inline(text:string){
 text = capitalizeDisplayText(text);
 return text.split(/(\*\*[^*\n]+\*\*)/g).map((part,index)=>part.startsWith("**")&&part.endsWith("**")?<strong key={index}>{part.slice(2,-2)}</strong>:<Fragment key={index}>{part}</Fragment>);
}
// Preserve semicolons inside URLs and entities. Only prose lists become bullet points.
function readableLines(text:string):string[]{
 const protectedValues:string[]=[];
 const safe=text.replace(/https?:\/\/\S+|&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi,value=>{protectedValues.push(value);return `\uE000${protectedValues.length-1}\uE001`;});
 const restore=(value:string)=>value.replace(/\uE000(\d+)\uE001/g,(_,index)=>protectedValues[Number(index)]);
 return safe.replace(/\r\n?/g,"\n").split("\n").flatMap(raw=>{
  const parts=raw.split(/;\s*/).map(part=>part.trim()).filter(Boolean);
  if(parts.length<2)return [restore(raw.replace(/;+\s*$/,""))];
  const heading=parts[0].match(/^(\*\*[^*\n]+:\*\*|[^:\n]{1,80}:)\s*(.*)$/);
  const values=heading?[heading[2],...parts.slice(1)].filter(Boolean):parts;
  return [...(heading?[restore(heading[1])]:[]),...values.map(part=>"- "+restore(part.replace(/^(?:[-•]|\d+[.)])\s+/,"")))];
 });
}
export default function ChatMessageText({text}:{text:string}){
 const blocks:{list:boolean;lines:string[]}[]=[];
 for(const raw of readableLines(text)){
  const line=raw.trim();if(!line){blocks.push({list:false,lines:[]});continue;}
  const match=line.match(/^(?:[-•]|\d+[.)])\s+(.+)$/);
  const previous=blocks[blocks.length-1];
  if(match&&previous?.list)previous.lines.push(match[1]);
  else blocks.push({list:!!match,lines:[match?match[1]:line]});
 }
 return <div className="bc4-chatText">{blocks.filter(b=>b.lines.length).map((b,index)=>b.list?<ul key={index}>{b.lines.map((line,i)=><li key={i}>{inline(line)}</li>)}</ul>:<p key={index}>{inline(b.lines[0])}</p>)}</div>;
}
