// Aggregate a Ballchasing Players game by game CSV for one documented 3v3 tournament.
// Node.js: node tools/replay-car-usage.cjs export.csv
// Use the "Each game once" export. No network calls, tokens, or personal data in output.
"use strict";
function parseCSV(input) {
  input = input.replace(/^\uFEFF/, "");
  const first = input.split(/\r?\n/, 1)[0];
  const delimiter = [",", ";", "\t"].find(d => first.split(d).length >= 3);
  if (!delimiter) throw Error("CSV delimiter not recognized");
  const rows = [];
  let row = [], field = "", quoted = false;
  function endField() { row.push(field); field = ""; }
  function endRow() { endField(); if (row.some(v => v !== "")) rows.push(row); row = []; }
  for (let i=0; i<input.length; i++) {
    const c=input[i];
    if (quoted) {
      if (c === '"') { if(input[i+1]==='"'){ field+='"'; i++; } else quoted=false; }
      else field+=c;
    } else if (c==='"' && field==="") quoted=true;
    else if (c===delimiter) endField();
    else if(c==="\r" || c==="\n"){ if(c==="\r" && input[i+1]==="\n")i++; endRow(); }
    else field+=c;
  }
  if(quoted)throw Error("Unterminated quoted CSV field");
  if(field!=="" || row.length)endRow();
  if(!rows.length)throw Error("Empty CSV");
  const header=rows.shift().map(x=>x.trim().toLowerCase());
  if(new Set(header).size!==header.length)throw Error("Duplicate CSV column");
  for(const key of ["replay id","car name","game key","same game as"]) if(!header.includes(key))throw Error("Missing required column: "+key);
  return rows.map((r,i)=>{
    if(r.length!==header.length)throw Error("Column count mismatch on row "+(i+2));
    return Object.fromEntries(header.map((k,j)=>[k,r[j].trim()]));
  });
}
function summarize(rows) {
  const replays=new Map();
  let missingReplayRows=0;
  for(const row of rows){
    if(!row["replay id"]){missingReplayRows++;continue;}
    const id=row["replay id"];
    if(!replays.has(id))replays.set(id,[]);
    replays.get(id).push(row);
  }
  const seen=new Set(),counts=new Map();
  let games=0,duplicateReplays=0,incompleteReplays=0,unknown=0,unkeyedGames=0;
  // Prefer canonical copies, but never count a flagged duplicate as a separate game.
  for(const [id,players] of replays){
    if(players.some(p=>p["same game as"])){duplicateReplays++;continue;}
    const keys=new Set(players.map(p=>p["game key"]).filter(Boolean));
    if(keys.size>1 || players.length!==6){incompleteReplays++;continue;}
    const gameKey=keys.values().next().value;
    const key=gameKey ? "game:"+gameKey : "replay:"+id;
    if(seen.has(key)){duplicateReplays++;continue;}
    seen.add(key);games++;
    if(!gameKey)unkeyedGames++;
    for(const p of players){
      const car=p["car name"];
      if(!car){unknown++;continue;}
      counts.set(car,(counts.get(car)||0)+1);
    }
  }
  const known=[...counts.values()].reduce((a,b)=>a+b,0);
  return {games,knownCarRecords:known,unknownCarRecords:unknown,duplicateReplays,incompleteReplays,missingReplayRows,unkeyedGames,
    cars:[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([name,count])=>({name,count,percentOfKnown:Math.round(10000*count/known)/100}))};
}
if(typeof module!=="undefined"){
  module.exports={parseCSV,summarize};
  if(require.main===module){
    if(process.argv.length!==3)throw Error("Usage: node tools/replay-car-usage.cjs export.csv");
    const fs=require("node:fs");
    console.log(JSON.stringify(summarize(parseCSV(fs.readFileSync(process.argv[2],"utf8"))),null,2));
  }
}
