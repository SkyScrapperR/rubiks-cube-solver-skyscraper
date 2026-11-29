// 24 proper cube rotations. Facelet model matches kit cube.mjs (U,R,F,D,L,B row-major).
const FACES='URFDLB';
const N={U:[0,1,0],R:[1,0,0],F:[0,0,1],D:[0,-1,0],L:[-1,0,0],B:[0,0,-1]};
const FL=[];
for(const f of FACES){
  const n=N[f];
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    let p;
    if(f==='U')p=[c-1,1,r-1];
    else if(f==='D')p=[c-1,-1,1-r];
    else if(f==='F')p=[c-1,1-r,1];
    else if(f==='B')p=[1-c,1-r,-1];
    else if(f==='R')p=[1,1-r,1-c];
    else p=[-1,1-r,c-1];
    FL.push({p,n});
  }
}
const FACEARR=[...FACES];
const findFace=n=>FACEARR.findIndex(f=>N[f][0]===n[0]&&N[f][1]===n[1]&&N[f][2]===n[2]);
function faceRC(f,p){
  if(f==='U')return[p[2]+1,p[0]+1];
  if(f==='D')return[1-p[2],p[0]+1];
  if(f==='F')return[1-p[1],p[0]+1];
  if(f==='B')return[1-p[1],1-p[0]];
  if(f==='R')return[1-p[1],1-p[2]];
  return[1-p[1],p[2]+1];
}
const rv=(M,v)=>[M[0][0]*v[0]+M[0][1]*v[1]+M[0][2]*v[2],M[1][0]*v[0]+M[1][1]*v[1]+M[1][2]*v[2],M[2][0]*v[0]+M[2][1]*v[1]+M[2][2]*v[2]];
const mul=(A,B)=>A.map(row=>[0,1,2].map(j=>row[0]*B[0][j]+row[1]*B[1][j]+row[2]*B[2][j]));
const det=M=>M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
const X=[[1,0,0],[0,0,-1],[0,1,0]],Y=[[0,0,1],[0,1,0],[-1,0,0]],Z=[[0,-1,0],[1,0,0],[0,0,1]];
const perms=[];const seen=new Set();
for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let z=0;z<4;z++){
  let M=[[1,0,0],[0,1,0],[0,0,1]];
  for(let i=0;i<x;i++)M=mul(X,M);for(let i=0;i<y;i++)M=mul(Y,M);for(let i=0;i<z;i++)M=mul(Z,M);
  const k=JSON.stringify(M);if(seen.has(k)||det(M)!==1)continue;seen.add(k);perms.push(M);
}
// move m -> rotated move: face letter relabel, same power (proper rotations preserve cw)
function rotMove(m,M){
  const face=FACES[(m/3)|0],pow=m%3;
  return findFace(rv(M,N[face]))*3+pow;
}
export function rotateFacelets(s,M){
  const out=new Array(54);
  for(let i=0;i<54;i++){
    const {p,n}=FL[i];
    const p2=rv(M,p),n2=rv(M,n);
    const fi=findFace(n2),[r,c]=faceRC(FACES[fi],p2);
    out[9*fi+3*r+c]=FACES[findFace(rv(M,N[s[i]]))];
  }
  return out.join('');
}
export {perms,rotMove};
