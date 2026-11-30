export const SUPPORTED_CHAINS = ['Unspecified', 'Midnight', 'Ethereum', 'Bitcoin', 'Solana', 'Cardano', 'Celo', 'Arbitrum', 'Base', 'Other'] as const;
export type Chain = (typeof SUPPORTED_CHAINS)[number];
export type Holding = { id: string; symbol: string; quantity: number; price: number; chain?: Chain };
export type Shock = Record<string, number>;
export type RiskAlert = { level: 'high'|'medium'|'info'; title: string; detail: string };
export const starterHoldings: Holding[] = [
  { id:'example-btc', symbol:'BTC', quantity:0.42, price:92000, chain:'Bitcoin' },
  { id:'example-eth', symbol:'ETH', quantity:5.8, price:3100, chain:'Ethereum' },
  { id:'example-sol', symbol:'SOL', quantity:80, price:145, chain:'Solana' },
  { id:'example-usdc', symbol:'USDC', quantity:12500, price:1, chain:'Ethereum' },
];
export const defaultShocks: Shock = { BTC:-25, ETH:-35, SOL:-45, USDC:0, OTHER:-30 };
export const money = (n:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
export const pct = (n:number) => `${Number.isFinite(n)?n.toFixed(1):'0.0'}%`;
export const valueOf = (h:Holding) => h.quantity*h.price;
export const totalOf = (holdings:Holding[]) => holdings.reduce((a,h)=>a+valueOf(h),0);
export const rowsOf = (holdings:Holding[]) => { const total=totalOf(holdings); return holdings.map(h=>({...h,chain:h.chain||'Unspecified',value:valueOf(h),weight:total>0?valueOf(h)/total*100:0})).sort((a,b)=>b.value-a.value); };
export const hhi = (weights:number[])=>weights.reduce((s,w)=>s+(w/100)**2,0)*10000;
export const concentrationScore = (weights:number[]) => Math.round(hhi(weights)/100); // HHI scaled 0–100. Not a volatility or default risk estimate.

export function validateHoldings(value:unknown):Holding[]{
 if(!Array.isArray(value)||value.length>500)throw new Error('Portfolio must contain at most 500 holdings.');
 return value.map((h,i)=>{
  if(!h||typeof h!=='object')throw new Error(`Invalid portfolio entry ${i+1}.`);
  const row=h as Record<string,unknown>;
  const symbol=String(row.symbol??'').trim().toUpperCase();
  const quantity=row.quantity,price=row.price;
  if(!/^[A-Z0-9._-]{2,16}$/.test(symbol)||typeof quantity!=='number'||!Number.isFinite(quantity)||quantity<=0||typeof price!=='number'||!Number.isFinite(price)||price<0)throw new Error(`Invalid portfolio entry ${i+1}.`);
  const chain=SUPPORTED_CHAINS.includes(row.chain as Chain)?row.chain as Chain:'Unspecified';
  return {id:typeof row.id==='string'&&row.id.length<80?row.id:`restored-${i}`,symbol,quantity,price,chain};
 });
}
export function chainExposure(holdings:Holding[]){
 const total=totalOf(holdings);const values=new Map<string,number>();
 for(const h of holdings){const chain=h.chain||'Unspecified';values.set(chain,(values.get(chain)||0)+valueOf(h));}
 return [...values.entries()].map(([chain,value])=>({chain,value,weight:total>0?100*value/total:0})).sort((a,b)=>b.value-a.value);
}
export function alertsFor(holdings:Holding[]):RiskAlert[]{
 const rows=rowsOf(holdings); if(!rows.length || totalOf(holdings)<=0) return [{level:'info',title:'No holdings yet',detail:'Add holdings to calculate exposure and receive concentration alerts.'}];
 const out:RiskAlert[]=[];const top=rows[0];const topTwo=rows.slice(0,2).reduce((s,r)=>s+r.weight,0);
 if(top.weight>=40)out.push({level:'high',title:`${top.symbol} dominates your portfolio`,detail:`${pct(top.weight)} of recorded value is in one holding. Consider reviewing concentration.`});
 if(topTwo>=70 && rows.length>1)out.push({level:'medium',title:'Top two holdings drive exposure',detail:`Your largest two holdings account for ${pct(topTwo)} of portfolio value.`});
 if(rows.length<=2)out.push({level:'medium',title:'Limited diversification',detail:`Only ${rows.length} holding${rows.length===1?' is':'s are'} recorded. This is not a volatility estimate.`});
 const chains=chainExposure(holdings).filter(c=>c.chain!=='Unspecified');
 if(chains[0]?.weight>=75 && chains[0].value>0)out.push({level:'medium',title:`High ${chains[0].chain} network exposure`,detail:`${pct(chains[0].weight)} of your portfolio is labeled ${chains[0].chain}. This is based on manual chain labels, not verified on-chain holdings.`});
 if(!out.length)out.push({level:'info',title:'No concentration limits triggered',detail:'Your holdings are below the current simple concentration thresholds. Liquidity and market correlations are not assessed.'});
 return out;
}
export function simulate(holdings:Holding[], shocks:Shock){const current=totalOf(holdings); const simulated=holdings.reduce((s,h)=>s+valueOf(h)*(1+(shocks[h.symbol.toUpperCase()]??shocks.OTHER??0)/100),0); return {current,simulated,change:simulated-current,changePercent:current?((simulated/current)-1)*100:0};}
export function simulateAllocation(holdings:Holding[],shocks:Shock,targetById:Record<string,number>){
 const current=totalOf(holdings);const rows=rowsOf(holdings);
 const sum=rows.reduce((s,r)=>s+(targetById[r.id]??r.weight),0);
 if(!rows.length||Math.abs(sum-100)>0.11||rows.some(r=>(targetById[r.id]??r.weight)<0))return null;
 const simulated=rows.reduce((s,r)=>s+current*((targetById[r.id]??r.weight)/100)*(1+(shocks[r.symbol]??shocks.OTHER??0)/100),0);
 return {current,simulated,change:simulated-current,changePercent:current?((simulated/current)-1)*100:0};
}
// Capped-allocation planning is deterministic, hypothetical, and NEVER places trades.
// It cannot create a diversified plan when there are too few holdings for the chosen cap.
export function planCappedAllocation(holdings:Holding[],cap:number){
 const rows=rowsOf(holdings);if(!rows.length||!Number.isFinite(cap)||cap<=0||cap>100||rows.length*cap<100-1e-8||totalOf(holdings)<=0)return null;
 const weights=rows.map(r=>r.weight);const targets=weights.map(w=>Math.min(w,cap));
 let leftover=100-targets.reduce((s,t)=>s+t,0);
 for(let pass=0;pass<100 && leftover>1e-9;pass++){
  const capacity=targets.map(t=>Math.max(0,cap-t));const available=capacity.reduce((a,b)=>a+b,0);
  if(available<leftover-1e-7)return null;
  let sent=0;
  for(let i=0;i<targets.length;i++){
   const part=Math.min(capacity[i],leftover*capacity[i]/available);targets[i]+=part;sent+=part;
  }
  leftover=Math.max(0,leftover-sent);
 }
 return Object.fromEntries(rows.map((r,i)=>[r.id,targets[i]])) as Record<string,number>;
}
export function parseHoldingsCsv(source:string):Holding[]{
 const lines=source.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(Boolean);
 if(lines.length<2)throw new Error('CSV must include a header and at least one holding.');
 const header=lines[0].split(',').map(s=>s.trim().replace(/^"|"$/g,'').toLowerCase());
 const symbolI=header.indexOf('symbol'), qtyI=header.indexOf('quantity'), priceI=header.indexOf('price'), chainI=header.indexOf('chain');
 if(symbolI<0||qtyI<0||priceI<0)throw new Error('Required CSV columns: symbol,quantity,price; optional: chain');
 const parsed=lines.slice(1).map((line,i)=>{const columns=line.split(',').map(s=>s.trim().replace(/^"|"$/g,''));const symbol=(columns[symbolI]||'').toUpperCase();const quantity=Number(columns[qtyI]);const price=Number(columns[priceI]);const chainInput=chainI>=0?columns[chainI]:'Unspecified';const chain=SUPPORTED_CHAINS.find(c=>c.toLowerCase()===chainInput.toLowerCase());if(!chain)throw new Error(`Unknown chain on CSV row ${i+2}: ${chainInput}`);if(!/^[A-Z0-9._-]{2,16}$/.test(symbol)||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(price)||price<0)throw new Error(`Invalid holding on CSV row ${i+2}.`);return {id:`import-${Date.now()}-${i}`,symbol,quantity,price,chain};});
 if(parsed.length>500)throw new Error('Limit imports to 500 rows.'); return parsed;
}
export function toCsv(holdings:Holding[]){return ['symbol,quantity,price,chain',...holdings.map(h=>`${h.symbol},${h.quantity},${h.price},${h.chain||'Unspecified'}`)].join('\n');}
