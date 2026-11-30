export type Holding = { id: string; symbol: string; quantity: number; price: number };
export type Shock = Record<string, number>;
export type RiskAlert = { level: 'high'|'medium'|'info'; title: string; detail: string };
export const starterHoldings: Holding[] = [
  { id:'example-btc', symbol:'BTC', quantity:0.42, price:92000 },
  { id:'example-eth', symbol:'ETH', quantity:5.8, price:3100 },
  { id:'example-sol', symbol:'SOL', quantity:80, price:145 },
  { id:'example-usdc', symbol:'USDC', quantity:12500, price:1 },
];
export const defaultShocks: Shock = { BTC:-25, ETH:-35, SOL:-45, USDC:0, OTHER:-30 };
export const money = (n:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
export const pct = (n:number) => `${Number.isFinite(n)?n.toFixed(1):'0.0'}%`;
export const valueOf = (h:Holding) => h.quantity*h.price;
export const totalOf = (holdings:Holding[]) => holdings.reduce((a,h)=>a+valueOf(h),0);
export const rowsOf = (holdings:Holding[]) => { const total=totalOf(holdings); return holdings.map(h=>({...h,value:valueOf(h),weight:total>0?valueOf(h)/total*100:0})).sort((a,b)=>b.value-a.value); };
export const hhi = (weights:number[])=>weights.reduce((s,w)=>s+(w/100)**2,0)*10000;
export const concentrationScore = (weights:number[]) => Math.round(hhi(weights)/100); // HHI rescaled 0–100, not a holistic risk prediction
export function alertsFor(holdings:Holding[]):RiskAlert[]{
 const rows=rowsOf(holdings); if(!rows.length || totalOf(holdings)<=0) return [{level:'info',title:'No holdings yet',detail:'Add holdings to calculate exposure and receive concentration alerts.'}];
 const out:RiskAlert[]=[];const top=rows[0];const topTwo=rows.slice(0,2).reduce((s,r)=>s+r.weight,0);
 if(top.weight>=40)out.push({level:'high',title:`${top.symbol} dominates your portfolio`,detail:`${pct(top.weight)} of recorded value is in one asset. Consider reviewing concentration.`});
 if(topTwo>=70 && rows.length>1)out.push({level:'medium',title:'Top two holdings drive exposure',detail:`Your largest two assets account for ${pct(topTwo)} of portfolio value.`});
 if(rows.length<=2)out.push({level:'medium',title:'Limited diversification',detail:`Only ${rows.length} asset${rows.length===1?' is':'s are'} recorded. This is a concentration flag, not a volatility estimate.`});
 if(!out.length)out.push({level:'info',title:'No concentration limits triggered',detail:'Your holdings are below the current simple concentration thresholds. Market, liquidity and correlation risks are not assessed.'});
 return out;
}
export function simulate(holdings:Holding[], shocks:Shock){const current=totalOf(holdings); const simulated=holdings.reduce((s,h)=>s+valueOf(h)*(1+(shocks[h.symbol.toUpperCase()]??shocks.OTHER??0)/100),0); return {current,simulated,change:simulated-current,changePercent:current?((simulated/current)-1)*100:0};}
export function parseHoldingsCsv(source:string):Holding[]{
 const lines=source.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(Boolean);
 if(lines.length<2)throw new Error('CSV must include a header and at least one holding.');
 const header=lines[0].split(',').map(s=>s.trim().replace(/^"|"$/g,'').toLowerCase());
 const symbolI=header.indexOf('symbol'), qtyI=header.indexOf('quantity'), priceI=header.indexOf('price');
 if(symbolI<0||qtyI<0||priceI<0)throw new Error('Required CSV columns: symbol,quantity,price');
 const parsed=lines.slice(1).map((line,i)=>{const columns=line.split(',').map(s=>s.trim().replace(/^"|"$/g,''));const symbol=(columns[symbolI]||'').toUpperCase();const quantity=Number(columns[qtyI]);const price=Number(columns[priceI]);if(!/^[A-Z0-9._-]{2,16}$/.test(symbol)||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(price)||price<0)throw new Error(`Invalid holding on CSV row ${i+2}.`);return {id:`import-${Date.now()}-${i}`,symbol,quantity,price};});
 if(parsed.length>500)throw new Error('Limit imports to 500 rows.'); return parsed;
}
export function toCsv(holdings:Holding[]){return ['symbol,quantity,price',...holdings.map(h=>`${h.symbol},${h.quantity},${h.price}`)].join('\n');}
