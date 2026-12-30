const WardMesh=(()=>{
const wards=["Acute","Step-down","Rehab","Observation"];
function score(staff,weights=[1,1,1]){
 if(!Array.isArray(staff)||staff.length!==4||staff.some(s=>!Number.isFinite(s.skill)||!Number.isFinite(s.load)||!Number.isFinite(s.continuity)))throw new TypeError("Four valid staff profiles required");
 const perms=[];function walk(a,left){if(!left.length){perms.push(a);return;}for(const x of left)walk([...a,x],left.filter(y=>y!==x));}walk([],staff.map((_,i)=>i));
 const ranked=perms.map(p=>{let skill=0,load=0,continuity=0;p.forEach((idx,w)=>{const s=staff[idx];skill+=Math.max(0,wards.length-w-s.skill)*weights[0];load+=Math.pow(s.load-[5,3,2,2][w],2)*weights[1];continuity+=(1-s.continuity)*weights[2]*(w===0?1.4:1);});return {assignment:p,skill,load,continuity,total:skill+load+continuity};}).sort((a,b)=>a.total-b.total||a.assignment.join("").localeCompare(b.assignment.join("")));
 return {best:ranked[0],runnerUp:ranked[1],alternatives:ranked.length,ranked};
}
return {wards,score};
})();if(typeof module!=="undefined")module.exports=WardMesh;
