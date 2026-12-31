// Only the simulation updates the lab ledger. No platform calls during steps,
// forecasting, or paired controls. An archived day is 40 complete ticks.
const edenProgress=(()=>{
 function audit(a,assisted,gas){
  const pure=a.mode===1&&a.mask===1023&&!a.changed&&!assisted&&gas<=(a.edenGas??a.exhaust)
  a.edenGas=gas
  a.edenRun=pure?(a.edenRun||0)+1:0
 }
 function passed(g){
  const a=g.review?.audit, twin=g.study.active?.pair?g.study.twin?.review?.audit:a
  const count=Math.round(g.streak*40)
  if(!a||!twin||a.steps!==count||twin.steps!==count||g.study.control)return
  const d=Math.floor(Math.min(count,a.edenRun||0,twin.edenRun||0)/40)
  if(d>(g.lab.edenBest||0))g.lab.edenBest=d
 }
 function discoveries(lab,balls){
  const ids=new Set(Array.isArray(lab.edenFound)?lab.edenFound:[])
  for(const g of balls){
   if(g.study?.control)continue
   for(const group of [g.evo.nodes,g.succ.novel||[]])for(const n of group){
    if(!n?.evidence||n.imported)continue
    // Same global lineage tag follows a transfer to a second sphere.
    if(!n.tag){lab.nextTag=(lab.nextTag||0)+1;n.tag=lab.nextTag}
    ids.add(n.tag)
   }
  }
  if(ids.size!==(lab.edenFound?.length||0))lab.edenFound=[...ids]
  return ids.size
 }
 function scores(lab,balls){
  return [discoveries(lab,balls)-(lab.edenStartSpecies||0),lab.rep-(lab.edenStartRep||0),lab.edenBest||0]
   .map(v=>Number.isSafeInteger(v)&&v>0&&v<2147483648?v:0)
 }
 // Local JSON remains playable. Count only subsequent work on the boards.
 function imported(data){
  const lab=data.lab
  lab.edenFound=[];lab.edenBest=0;lab.edenStartRep=lab.rep
  lab.edenStartSpecies=discoveries(lab,data.items)
  for(const g of data.items)for(const s of [g,g.study?.twin])if(s?.review?.audit)s.review.audit.edenRun=0
 }
 return {audit,passed,scores,imported}
})()
