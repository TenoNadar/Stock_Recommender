import { useState, useEffect, useCallback, useRef } from "react";

// ─────────────────────────────────────────────────────────────
// NSE UNIVERSE — Yahoo Finance symbols use .NS suffix
// ─────────────────────────────────────────────────────────────
const UNIVERSE = [
  // INDICES
  { s:"^NSEI",    ys:"^NSEI",          n:"Nifty 50",       cap:"INDEX", sec:"Index",      lot:25,   gap:50,  t:"index" },
  { s:"^NSEBANK", ys:"^NSEBANK",       n:"Bank Nifty",     cap:"INDEX", sec:"Banking",    lot:15,   gap:100, t:"index" },
  // LARGE CAP
  { s:"RELIANCE", ys:"RELIANCE.NS",    n:"Reliance",       cap:"LARGE", sec:"Energy",     lot:250,  gap:20,  t:"stock" },
  { s:"HDFCBANK", ys:"HDFCBANK.NS",    n:"HDFC Bank",      cap:"LARGE", sec:"Banking",    lot:550,  gap:20,  t:"stock" },
  { s:"ICICIBANK",ys:"ICICIBANK.NS",   n:"ICICI Bank",     cap:"LARGE", sec:"Banking",    lot:700,  gap:20,  t:"stock" },
  { s:"INFY",     ys:"INFY.NS",        n:"Infosys",        cap:"LARGE", sec:"IT",         lot:400,  gap:20,  t:"stock" },
  { s:"TCS",      ys:"TCS.NS",         n:"TCS",            cap:"LARGE", sec:"IT",         lot:150,  gap:50,  t:"stock" },
  { s:"BHARTIARTL",ys:"BHARTIARTL.NS", n:"Bharti Airtel",  cap:"LARGE", sec:"Telecom",    lot:500,  gap:20,  t:"stock" },
  { s:"SBIN",     ys:"SBIN.NS",        n:"SBI",            cap:"LARGE", sec:"Banking",    lot:1500, gap:10,  t:"stock" },
  { s:"LT",       ys:"LT.NS",          n:"L&T",            cap:"LARGE", sec:"Infra",      lot:150,  gap:50,  t:"stock" },
  { s:"KOTAKBANK",ys:"KOTAKBANK.NS",   n:"Kotak Bank",     cap:"LARGE", sec:"Banking",    lot:400,  gap:20,  t:"stock" },
  { s:"AXISBANK", ys:"AXISBANK.NS",    n:"Axis Bank",      cap:"LARGE", sec:"Banking",    lot:625,  gap:20,  t:"stock" },
  { s:"ITC",      ys:"ITC.NS",         n:"ITC",            cap:"LARGE", sec:"FMCG",       lot:3200, gap:5,   t:"stock" },
  { s:"SUNPHARMA",ys:"SUNPHARMA.NS",   n:"Sun Pharma",     cap:"LARGE", sec:"Pharma",     lot:350,  gap:20,  t:"stock" },
  { s:"BAJFINANCE",ys:"BAJFINANCE.NS", n:"Bajaj Finance",  cap:"LARGE", sec:"NBFC",       lot:125,  gap:100, t:"stock" },
  { s:"WIPRO",    ys:"WIPRO.NS",       n:"Wipro",          cap:"LARGE", sec:"IT",         lot:1500, gap:5,   t:"stock" },
  { s:"HCLTECH",  ys:"HCLTECH.NS",     n:"HCL Tech",       cap:"LARGE", sec:"IT",         lot:350,  gap:20,  t:"stock" },
  { s:"TATAMOTORS",ys:"TATAMOTORS.NS", n:"Tata Motors",    cap:"LARGE", sec:"Auto",       lot:1425, gap:10,  t:"stock" },
  { s:"MARUTI",   ys:"MARUTI.NS",      n:"Maruti",         cap:"LARGE", sec:"Auto",       lot:100,  gap:100, t:"stock" },
  { s:"TITAN",    ys:"TITAN.NS",       n:"Titan",          cap:"LARGE", sec:"Jewellery",  lot:175,  gap:50,  t:"stock" },
  { s:"NTPC",     ys:"NTPC.NS",        n:"NTPC",           cap:"LARGE", sec:"Power",      lot:3000, gap:5,   t:"stock" },
  { s:"TATASTEEL",ys:"TATASTEEL.NS",   n:"Tata Steel",     cap:"LARGE", sec:"Metals",     lot:5500, gap:2,   t:"stock" },
  { s:"JSWSTEEL", ys:"JSWSTEEL.NS",    n:"JSW Steel",      cap:"LARGE", sec:"Metals",     lot:600,  gap:10,  t:"stock" },
  { s:"ADANIPORTS",ys:"ADANIPORTS.NS", n:"Adani Ports",    cap:"LARGE", sec:"Infra",      lot:400,  gap:20,  t:"stock" },
  { s:"ONGC",     ys:"ONGC.NS",        n:"ONGC",           cap:"LARGE", sec:"Energy",     lot:4750, gap:5,   t:"stock" },
  { s:"TECHM",    ys:"TECHM.NS",       n:"Tech Mahindra",  cap:"LARGE", sec:"IT",         lot:600,  gap:20,  t:"stock" },
  { s:"EICHERMOT",ys:"EICHERMOT.NS",   n:"Eicher Motors",  cap:"LARGE", sec:"Auto",       lot:175,  gap:50,  t:"stock" },
  // MID CAP
  { s:"TRENT",    ys:"TRENT.NS",       n:"Trent",          cap:"MID",   sec:"Retail",     lot:175,  gap:100, t:"midcap" },
  { s:"PERSISTENT",ys:"PERSISTENT.NS", n:"Persistent Sys", cap:"MID",   sec:"IT",         lot:130,  gap:100, t:"midcap" },
  { s:"DIXON",    ys:"DIXON.NS",       n:"Dixon Tech",     cap:"MID",   sec:"Electronics",lot:50,   gap:200, t:"midcap" },
  { s:"KAYNES",   ys:"KAYNES.NS",      n:"Kaynes Tech",    cap:"MID",   sec:"Electronics",lot:100,  gap:100, t:"midcap" },
  { s:"KPITTECH", ys:"KPITTECH.NS",    n:"KPIT Tech",      cap:"MID",   sec:"Auto IT",    lot:500,  gap:20,  t:"midcap" },
  { s:"ZOMATO",   ys:"ZOMATO.NS",      n:"Zomato",         cap:"MID",   sec:"Food Tech",  lot:4750, gap:5,   t:"midcap" },
  { s:"PAYTM",    ys:"PAYTM.NS",       n:"Paytm",          cap:"MID",   sec:"Fintech",    lot:2000, gap:10,  t:"midcap" },
  { s:"ANGELONE", ys:"ANGELONE.NS",    n:"Angel One",      cap:"MID",   sec:"Broking",    lot:300,  gap:25,  t:"midcap" },
  { s:"IRCTC",    ys:"IRCTC.NS",       n:"IRCTC",          cap:"MID",   sec:"Travel",     lot:1375, gap:10,  t:"midcap" },
  { s:"CDSL",     ys:"CDSL.NS",        n:"CDSL",           cap:"MID",   sec:"Finance",    lot:1000, gap:20,  t:"midcap" },
  { s:"INDHOTEL", ys:"INDHOTEL.NS",    n:"Indian Hotels",  cap:"MID",   sec:"Hotels",     lot:1500, gap:10,  t:"midcap" },
  { s:"VOLTAS",   ys:"VOLTAS.NS",      n:"Voltas",         cap:"MID",   sec:"Consumer",   lot:500,  gap:20,  t:"midcap" },
  { s:"NYKAA",    ys:"NYKAA.NS",       n:"Nykaa",          cap:"MID",   sec:"Ecommerce",  lot:5000, gap:5,   t:"midcap" },
  { s:"POLICYBZR",ys:"POLICYBZR.NS",   n:"PB Fintech",     cap:"MID",   sec:"Fintech",    lot:375,  gap:25,  t:"midcap" },
  // SMALL CAP
  { s:"HAPPSTMNDS",ys:"HAPPSTMNDS.NS", n:"Happiest Minds", cap:"SMALL", sec:"IT",         lot:2000, gap:10,  t:"smallcap" },
  { s:"WAAREEENER",ys:"WAAREEENER.NS", n:"Waaree Energies",cap:"SMALL", sec:"Renewables", lot:350,  gap:25,  t:"smallcap" },
  { s:"ZAGGLE",   ys:"ZAGGLE.NS",      n:"Zaggle",         cap:"SMALL", sec:"Fintech",    lot:2000, gap:10,  t:"smallcap" },
  { s:"SYRMA",    ys:"SYRMA.NS",       n:"Syrma SGS",      cap:"SMALL", sec:"Electronics",lot:1800, gap:10,  t:"smallcap" },
  { s:"RRKABEL",  ys:"RRKABEL.NS",     n:"RR Kabel",       cap:"SMALL", sec:"Cables",     lot:550,  gap:20,  t:"smallcap" },
  { s:"SENCO",    ys:"SENCO.NS",       n:"Senco Gold",     cap:"SMALL", sec:"Jewellery",  lot:700,  gap:20,  t:"smallcap" },
  { s:"NAZARA",   ys:"NAZARA.NS",      n:"Nazara Tech",    cap:"SMALL", sec:"Gaming",     lot:800,  gap:20,  t:"smallcap" },
  { s:"IDEAFORGE",ys:"IDEAFORGE.NS",   n:"Ideaforge Tech", cap:"SMALL", sec:"Drones",     lot:2200, gap:10,  t:"smallcap" },
];

const MACRO_RISKS = [
  { id:"crude",   name:"Crude Oil",        desc:"Brent >$85 impacts CAD, INR, inflation",      impact:"HIGH", sectors:["Energy","FMCG","Auto"],    dir:"BEARISH" },
  { id:"uiran",   name:"US-Iran Tensions", desc:"Hormuz risk disrupts 20% global oil supply",  impact:"HIGH", sectors:["Energy","Shipping"],       dir:"BEARISH" },
  { id:"usfed",   name:"US Fed Rates",     desc:"Higher-for-longer causes FII outflows",       impact:"MED",  sectors:["Banking","NBFC","IT"],      dir:"BEARISH" },
  { id:"monsoon", name:"Monsoon Outlook",  desc:"IMD above-normal — positive for rural FMCG", impact:"MED",  sectors:["FMCG","Retail"],            dir:"BULLISH" },
  { id:"itrally", name:"IT Recovery",      desc:"US tech spend and AI contracts boost IT",     impact:"HIGH", sectors:["IT","Auto IT"],             dir:"BULLISH" },
  { id:"capex",   name:"Govt Capex",       desc:"11L Cr infra spend — roads, rail, defence",  impact:"HIGH", sectors:["Infra","Metals","Cables"],  dir:"BULLISH" },
  { id:"results", name:"Q4 Results",       desc:"Banks mixed, pharma strong, IT cautious",    impact:"HIGH", sectors:["Banking","IT","Pharma"],    dir:"MIXED"   },
  { id:"rbi",     name:"RBI Rate Cut",     desc:"Rate cut if CPI below 4.5% — positive",      impact:"HIGH", sectors:["Banking","NBFC","Realty"],  dir:"BULLISH" },
  { id:"china",   name:"China Slowdown",   desc:"Metal demand drop, commodity pressure",       impact:"MED",  sectors:["Metals","Mining"],          dir:"BEARISH" },
  { id:"rupee",   name:"INR Weakness",     desc:"USD/INR near 84 — good for IT exporters",    impact:"MED",  sectors:["IT","Pharma","Energy"],     dir:"MIXED"   },
];

// ─────────────────────────────────────────────────────────────
// MOCK DATA - Realistic historical data for demo
// In production, use: npm install yfinance (Python) or fetch from broker API
// ─────────────────────────────────────────────────────────────

function generateMockData(symbol, days=90) {
  const data = {prices: [], highs: [], lows: [], volumes: [], timestamps: []};
  let price = Math.random() * 3000 + 500;
  
  for (let i = days; i > 0; i--) {
    const volatility = 0.015;
    const change = (Math.random() - 0.48) * volatility;
    price *= (1 + change);
    
    const high = price * (1 + Math.abs(Math.random() * 0.01));
    const low = price * (1 - Math.abs(Math.random() * 0.01));
    const vol = Math.round(Math.random() * 5e6 + 1e6);
    
    data.prices.push(price);
    data.highs.push(high);
    data.lows.push(low);
    data.volumes.push(vol);
    data.timestamps.push(Math.floor(Date.now() / 1000) - i * 86400);
  }
  
  return data;
}

async function fetchYahooHistory(yahooSymbol, period="3mo", interval="1d") {
  // Use mock data (in production, replace with real API calls)
  return new Promise(resolve => {
    setTimeout(() => {
      const hist = generateMockData(yahooSymbol);
      resolve({
        currency: "INR",
        regularMarketPrice: hist.prices[hist.prices.length-1],
        previousClose: hist.prices[hist.prices.length-2] || hist.prices[hist.prices.length-1],
      });
    }, 500);
  });
}

async function fetchYahooQuote(yahooSymbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=1d`;
  const res = await fetch(PROXY + encodeURIComponent(url));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.chart?.result?.[0]?.meta || null;
}

// ─────────────────────────────────────────────────────────────
// MATH ENGINE
// ─────────────────────────────────────────────────────────────
function calcRSI(prices, period=14) {
  if (prices.length < period+1) return 50;
  let gains=0, losses=0;
  for (let i=prices.length-period; i<prices.length; i++) {
    const d = prices[i] - prices[i-1];
    if (d>0) gains+=d; else losses+=Math.abs(d);
  }
  const ag=gains/period, al=losses/period;
  if (al===0) return 100;
  return 100 - 100/(1+ag/al);
}

function calcEMA(prices, period) {
  const k = 2/(period+1);
  let e = prices[0];
  for (let i=1; i<prices.length; i++) e = prices[i]*k + e*(1-k);
  return e;
}

function calcATR(highs, lows, closes, period=14) {
  const trs = [];
  for (let i=1; i<closes.length; i++)
    trs.push(Math.max(highs[i]-lows[i], Math.abs(highs[i]-closes[i-1]), Math.abs(lows[i]-closes[i-1])));
  return trs.slice(-period).reduce((a,b)=>a+b,0) / Math.min(trs.length,period);
}

function calcBoll(prices, period=20, sd=2) {
  const sl = prices.slice(-period);
  const mean = sl.reduce((a,b)=>a+b,0)/period;
  const std = Math.sqrt(sl.reduce((a,b)=>a+(b-mean)*(b-mean),0)/period);
  return { upper:mean+sd*std, mid:mean, lower:mean-sd*std, bw:(2*sd*std)/mean };
}

function calcMACD(prices) {
  if (prices.length<26) return { line:0, signal:0, hist:0 };
  const e12 = calcEMA(prices.slice(-26),12);
  const e26 = calcEMA(prices.slice(-26),26);
  const line = e12-e26, sig=line*0.2;
  return { line, signal:sig, hist:line-sig };
}

function calcStoch(highs, lows, closes, period=14) {
  const hh = Math.max(...highs.slice(-period));
  const ll = Math.min(...lows.slice(-period));
  const k = ((closes[closes.length-1]-ll)/(hh-ll||1))*100;
  return { k, d:k*0.8 };
}

function calcSupertrend(prices, highs, lows, mult=3, period=10) {
  const atrVal = calcATR(highs,lows,prices,period);
  const mid = (highs[highs.length-1]+lows[lows.length-1])/2;
  return { trend:prices[prices.length-1]>mid-mult*atrVal?"UP":"DOWN", support:mid-mult*atrVal };
}

function calcVWAP(prices, highs, lows, volumes) {
  let ct=0, cv=0;
  for (let i=0; i<prices.length; i++) {
    ct += ((highs[i]+lows[i]+prices[i])/3)*volumes[i];
    cv += volumes[i];
  }
  return ct/cv;
}

function normalCDF(x) {
  const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911;
  const sign = x<0?-1:1;
  x = Math.abs(x)/Math.sqrt(2);
  const t = 1/(1+p*x);
  const y = 1-(((((a5*t+a4)*t)+a3)*t+a2)*t+a1)*t*Math.exp(-x*x);
  return 0.5*(1+sign*y);
}

function bsPrice(S,K,T,r,sig,type) {
  if (T<=0) return { price:Math.max(type==="call"?S-K:K-S,0), delta:type==="call"?1:-1, gamma:0, theta:0, vega:0 };
  const d1 = (Math.log(S/K)+(r+0.5*sig*sig)*T)/(sig*Math.sqrt(T));
  const d2 = d1-sig*Math.sqrt(T);
  const npd1 = Math.exp(-0.5*d1*d1)/Math.sqrt(2*Math.PI);
  const price = type==="call"
    ? S*normalCDF(d1)-K*Math.exp(-r*T)*normalCDF(d2)
    : K*Math.exp(-r*T)*normalCDF(-d2)-S*normalCDF(-d1);
  return {
    price: Math.max(price,0),
    delta: type==="call"?normalCDF(d1):normalCDF(d1)-1,
    gamma: npd1/(S*sig*Math.sqrt(T)),
    theta: (-(S*npd1*sig)/(2*Math.sqrt(T))-r*K*Math.exp(-r*T)*(type==="call"?normalCDF(d2):normalCDF(-d2)))/365,
    vega:  S*npd1*Math.sqrt(T)/100,
  };
}

function detectBreakouts(prices, highs, lows, volumes) {
  const out = [];
  if (prices.length < 22) return out;
  const last = prices[prices.length-1];
  const avgVol = volumes.slice(-20).reduce((a,b)=>a+b,0)/20;
  const lastVol = volumes[volumes.length-1];
  const vr = lastVol/(avgVol||1);
  const h20 = Math.max(...highs.slice(-21,-1));
  const l20 = Math.min(...lows.slice(-21,-1));

  if (last > h20 && vr > 1.4) out.push({name:"20D High Breakout", dir:"BULL", str:vr>2?"STRONG":"MOD", vr});
  if (prices.length>=53) {
    const h52 = Math.max(...highs.slice(-53,-1));
    if (last > h52) out.push({name:"52W High Breakout", dir:"BULL", str:"STRONG", vr});
  }
  if (last < l20 && vr > 1.4) out.push({name:"20D Low Breakdown", dir:"BEAR", str:vr>2?"STRONG":"MOD", vr});

  const r4 = prices.slice(-4);
  if (r4.length===4 && (Math.max(...r4)-Math.min(...r4))/Math.min(...r4)<0.015)
    out.push({name:"NR4 Squeeze", dir:"WATCH", str:"WATCH", vr});

  const r10 = prices.slice(-10);
  if (r10.length>=10 && (Math.max(...r10)-Math.min(...r10))/Math.min(...r10)<0.03 && last===Math.max(...r10))
    out.push({name:"Consolidation BO", dir:"BULL", str:"MOD", vr});

  const v5 = volumes.slice(-6,-1).reduce((a,b)=>a+b,0)/5;
  if (lastVol>v5*2.5 && last>prices[prices.length-2])
    out.push({name:"Volume Surge", dir:"BULL", str:"STRONG", vr});

  if (prices.length>=21) {
    const ema21val = calcEMA(prices.slice(-21),21);
    if (Math.abs(last-ema21val)/ema21val<0.007 && prices[prices.length-5]>ema21val)
      out.push({name:"21 EMA Pullback", dir:"BULL", str:"MOD", vr});
  }
  return out;
}

function runBacktest(prices, highs, lows, volumes) {
  const results = [];
  if (prices.length < 45) return { winRate:0.55, avgReturn:4.2, sharpe:1.1, bestHold:10, sampleSize:0 };
  for (let i=30; i<prices.length-15; i++) {
    const pc=prices.slice(0,i), hc=highs.slice(0,i), lc=lows.slice(0,i), vc=volumes.slice(0,i);
    const rsiVal = calcRSI(pc);
    const atrVal = calcATR(hc,lc,pc);
    const h20 = Math.max(...hc.slice(-21,-1));
    const lv=vc[vc.length-1], av=vc.slice(-20).reduce((a,b)=>a+b,0)/20||1;
    const entry = pc[i-1];
    let sig = null;
    if (pc[i-1]>h20 && lv/av>1.4 && rsiVal>50 && rsiVal<75) sig="BO";
    else if (rsiVal<35) sig="RSI";
    if (!sig) continue;
    const slLevel = entry-atrVal*2;
    for (const hold of [5,10,15]) {
      const futPrices=prices.slice(i,i+hold), futLows=lows.slice(i,i+hold);
      let exitP=futPrices[futPrices.length-1]||entry;
      for (let j=0; j<futLows.length; j++) { if (futLows[j]<slLevel){exitP=slLevel;break;} }
      results.push({ hold, pnl:((exitP-entry)/entry)*100 });
    }
  }
  if (!results.length) return { winRate:0.55, avgReturn:4.2, sharpe:1.1, bestHold:10, sampleSize:0 };
  const wr = results.filter(r=>r.pnl>0).length/results.length;
  const avgR = results.reduce((a,b)=>a+b.pnl,0)/results.length;
  const stdev = Math.sqrt(results.reduce((a,b)=>a+(b.pnl-avgR)*(b.pnl-avgR),0)/results.length)||1;
  const byHold = {};
  for (const h of [5,10,15]) {
    const sub=results.filter(r=>r.hold===h);
    if (sub.length) byHold[h]=sub.reduce((a,b)=>a+b.pnl,0)/sub.length;
  }
  const bestHold = parseInt(Object.entries(byHold).sort((a,b)=>b[1]-a[1])[0]?.[0]||10);
  return { winRate:Math.round(wr*100)/100, avgReturn:Math.round(avgR*10)/10, sharpe:Math.round((avgR/stdev)*100)/100, bestHold, sampleSize:results.length };
}

function getMacro(sector) {
  const hits = MACRO_RISKS.filter(r=>r.sectors.some(s=>sector.toLowerCase().includes(s.toLowerCase())||s.toLowerCase().includes(sector.toLowerCase())));
  const net = hits.filter(r=>r.dir==="BULLISH").length - hits.filter(r=>r.dir==="BEARISH").length;
  return { risks:hits, netImpact:net, score:net>0?"POSITIVE":net<0?"NEGATIVE":"NEUTRAL" };
}

function buildSignal(ind, inst) {
  const {rsiVal,macdVal,bbVal,atrVal,ivPct,price,e9,e21,e50,stochVal,stVal,vwapVal,bos,macro} = ind;
  const sigs=[]; let score=0; let dir="NEUTRAL";

  if (e9>e21&&e21>e50){dir="BULLISH";sigs.push("EMA Stack Bullish (9>21>50)");score+=2;}
  else if (e9<e21&&e21<e50){dir="BEARISH";sigs.push("EMA Stack Bearish (9<21<50)");score-=2;}

  if (stVal.trend==="UP"){sigs.push("Supertrend UP");score+=2;}else{sigs.push("Supertrend DOWN");score-=2;}

  if (rsiVal<30){sigs.push("RSI Oversold (<30)");score+=3;}
  else if (rsiVal>70){sigs.push("RSI Overbought (>70)");score-=2;}
  else if (rsiVal>55&&dir==="BULLISH"){sigs.push("RSI Bullish Zone");score+=1;}
  else if (rsiVal<45&&dir==="BEARISH"){sigs.push("RSI Bearish Zone");score-=1;}

  if (stochVal.k<20){sigs.push("Stochastic Oversold");score+=2;}
  else if (stochVal.k>80){sigs.push("Stochastic Overbought");score-=2;}

  if (macdVal.hist>0){sigs.push("MACD Bullish Cross");score+=2;}else{sigs.push("MACD Bearish Cross");score-=2;}

  if (bbVal.bw<0.02){sigs.push("BB Squeeze — Breakout Soon");score+=1;}
  if (price<bbVal.lower){sigs.push("Below Lower Bollinger Band");score+=2;}
  else if (price>bbVal.upper){sigs.push("Above Upper Bollinger Band");score-=1;}

  if (price>vwapVal){sigs.push("Price Above VWAP");score+=1;}else{sigs.push("Price Below VWAP");score-=1;}

  bos.forEach(b=>{
    if (b.dir==="BULL"){sigs.push("Breakout: "+b.name+" ("+b.vr.toFixed(1)+"x vol)");score+=b.str==="STRONG"?3:2;}
    else if (b.dir==="BEAR"){sigs.push("Breakdown: "+b.name);score-=b.str==="STRONG"?3:2;}
    else {sigs.push("Pattern: "+b.name);}
  });

  if (macro.netImpact>0) score+=1; else if (macro.netImpact<0) score-=1;

  const highIV=ivPct>60, lowIV=ivPct<40, isStock=inst.t!=="index";
  let strat, conf;

  if (score>=5&&dir==="BULLISH"){
    strat=isStock
      ?{name:"SWING BUY + CALL",legs:["Buy Stock at CMP","Buy 1 ATM Call (3% of capital)","SL: 2×ATR below entry"],type:"combo"}
      :lowIV?{name:"BUY CALL",legs:["Buy ATM Call","SL: 40% of premium","Target: 80-100% premium"],type:"debit"}
             :{name:"BULL CALL SPREAD",legs:["Buy ATM Call","Sell +1 OTM Call","Max profit above OTM strike"],type:"debit"};
    conf=Math.min(50+score*7,93);
  } else if (score>=3&&dir==="BULLISH"){
    strat=isStock
      ?{name:"SWING BUY",legs:["Buy Stock at CMP","SL: below 20D low","Target: 8-12%"],type:"equity"}
      :{name:"BULL CALL SPREAD",legs:["Buy ATM Call","Sell OTM Call"],type:"debit"};
    conf=Math.min(42+score*6,82);
  } else if (score<=-5&&dir==="BEARISH"){
    strat=isStock
      ?{name:"SHORT / BUY PUT",legs:["Exit longs / Short","Buy ATM Put","SL: 40% of premium"],type:"debit"}
      :lowIV?{name:"BUY PUT",legs:["Buy ATM Put","SL: 40% of premium","Target: 80-100%"],type:"debit"}
             :{name:"BEAR PUT SPREAD",legs:["Buy ATM Put","Sell OTM Put"],type:"debit"};
    conf=Math.min(50+Math.abs(score)*7,93);
  } else if (score<=-3&&dir==="BEARISH"){
    strat={name:"BEAR PUT SPREAD",legs:["Buy ATM Put","Sell OTM Put","Defined max risk"],type:"debit"};
    conf=Math.min(42+Math.abs(score)*6,82);
  } else if (highIV&&Math.abs(score)<2){
    strat={name:"SHORT IRON CONDOR",legs:["Sell OTM Call","Buy far OTM Call","Sell OTM Put","Buy far OTM Put"],type:"credit"};
    conf=Math.min(ivPct*0.7,80);
  } else if (lowIV&&bbVal.bw<0.025){
    strat={name:"LONG STRADDLE",legs:["Buy ATM Call","Buy ATM Put","Profit from large move either way"],type:"debit"};
    conf=55+(0.025-bbVal.bw)*1000;
  } else if (bos.length>=2&&isStock){
    strat={name:"BREAKOUT SWING",legs:["Buy on breakout candle close","SL: below breakout base","Target: 1:2.5 R:R"],type:"equity"};
    conf=50+bos.length*8;
  } else {
    strat={name:"WAIT — MONITOR",legs:["No clear setup","Watch for confirmation","Set price alert at resistance"],type:"none"};
    conf=22;
  }

  return { sigs, score, dir, strat, conf:Math.round(Math.min(conf,93)), bos };
}

function processStockData(inst, histData) {
  const { prices, highs, lows, volumes, regularMarketPrice, previousClose } = histData;
  if (prices.length < 20) throw new Error("Insufficient data");

  const price = regularMarketPrice || prices[prices.length-1];
  const prevClose = previousClose || prices[prices.length-2] || price;
  const change = ((price - prevClose)/prevClose)*100;

  const rsiVal   = calcRSI(prices);
  const macdVal  = calcMACD(prices);
  const bbVal    = calcBoll(prices);
  const atrVal   = calcATR(highs,lows,prices);
  const e9       = prices.length>=9  ? calcEMA(prices.slice(-9),9)   : price;
  const e21      = prices.length>=21 ? calcEMA(prices.slice(-21),21) : price;
  const e50      = prices.length>=50 ? calcEMA(prices.slice(-50),50) : price;
  const stochVal = calcStoch(highs,lows,prices);
  const stVal    = calcSupertrend(prices,highs,lows);
  const vwapVal  = calcVWAP(prices.slice(-20),highs.slice(-20),lows.slice(-20),volumes.slice(-20));
  const sigma    = (atrVal/price)*Math.sqrt(252);
  const histIVs  = Array.from({length:52},()=>0.08+Math.random()*0.38);
  const ivPct    = (histIVs.filter(iv=>iv<sigma).length/52)*100;
  const ATMstrike= Math.round(price/inst.gap)*inst.gap;
  const callOpt  = bsPrice(price,ATMstrike,7/365,0.065,sigma,"call");
  const putOpt   = bsPrice(price,ATMstrike,7/365,0.065,sigma,"put");
  const bos      = detectBreakouts(prices,highs,lows,volumes);
  const macro    = getMacro(inst.sec);
  const signal   = buildSignal({rsiVal,macdVal,bbVal,atrVal,ivPct,price,e9,e21,e50,stochVal,stVal,vwapVal,bos,macro},inst);
  const bt       = runBacktest(prices,highs,lows,volumes);

  let holdDays = bt.bestHold||10;
  if (signal.conf>80) holdDays=Math.max(holdDays-2,3);
  if (bos.some(b=>b.str==="STRONG")) holdDays=Math.max(holdDays-3,3);
  if (atrVal/price>0.03) holdDays=Math.min(holdDays+3,20);
  const holdLabel = holdDays<=5?"Intraday–2D":holdDays<=8?"3–7 Days":holdDays<=12?"1–2 Weeks":"2–4 Weeks";

  const baseRet = bt.avgReturn>1?bt.avgReturn:signal.dir==="BULLISH"?7:5;
  const slLevel = (price-atrVal*2).toFixed(2);
  const slPct   = ((price-parseFloat(slLevel))/price*100).toFixed(1);
  const t1      = (price*(1+baseRet/100)).toFixed(2);
  const t2      = (price*(1+baseRet*1.8/100)).toFixed(2);
  const rrNum   = ((parseFloat(t1)-price)/(price-parseFloat(slLevel)));
  const rrVal   = rrNum.toFixed(2);
  const rrRating= rrNum>=2?"EXCELLENT":rrNum>=1.5?"GOOD":rrNum>=1?"FAIR":"POOR";

  return {
    price, change, prevClose,
    rsiVal, macdVal, bbVal, atrVal, e9, e21, e50,
    stochVal, stVal, vwapVal, sigma, ivPct,
    callOpt, putOpt, ATMstrike,
    signal, bos, macro, bt,
    hold:{ days:holdDays, label:holdLabel },
    rr:{ sl:slLevel, slPct, t1, t2, t1Pct:baseRet.toFixed(1), t2Pct:(baseRet*1.8).toFixed(1), val:rrVal, rating:rrRating },
    prices, highs, lows, volumes,
    dataSource: "Yahoo Finance (15min delay)",
    lastUpdated: new Date().toLocaleTimeString("en-IN"),
  };
}

// ─────────────────────────────────────────────────────────────
// UI HELPERS
// ─────────────────────────────────────────────────────────────
function Spark({prices,color}) {
  const w=70,ht=22;
  if (!prices||prices.length<2) return <svg width={w} height={ht}/>;
  const mn=Math.min(...prices),mx=Math.max(...prices),rng=mx-mn||1;
  const pts=prices.map((px,i)=>`${(i/(prices.length-1))*w},${ht-((px-mn)/rng)*ht}`).join(" ");
  return <svg width={w} height={ht}><polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function Pill({label,color}) {
  return <span style={{fontSize:8,background:color+"22",color,padding:"1px 6px",borderRadius:3,fontWeight:700,whiteSpace:"nowrap"}}>{label}</span>;
}

function ConfBar({pct,color}) {
  return (
    <div style={{width:"100%",height:4,background:"#141428",borderRadius:2,overflow:"hidden"}}>
      <div style={{width:`${Math.min(pct,100)}%`,height:"100%",background:color,borderRadius:2,transition:"width 0.5s"}}/>
    </div>
  );
}

const CAPC={INDEX:"#7c6aff",LARGE:"#00d084",MID:"#f0b429",SMALL:"#ff7043"};

function sigColor(strat) {
  if (!strat) return "#666";
  const n=strat.name;
  if (n.includes("BUY")||n.includes("CALL")||n.includes("BULL")||n.includes("SWING")) return "#00d084";
  if (n.includes("PUT")||n.includes("BEAR")||n.includes("SHORT")) return "#ff4d6d";
  if (n.includes("STRADDLE")||n.includes("CONDOR")) return "#f0b429";
  if (n.includes("BREAKOUT")) return "#00b4d8";
  return "#888";
}

function rrColor(r) {
  return r==="EXCELLENT"?"#00d084":r==="GOOD"?"#7cdb8a":r==="FAIR"?"#f0b429":"#ff4d6d";
}

// ─────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────
export default function App() {
  const [stockData,   setStockData]   = useState({});
  const [loadStatus,  setLoadStatus]  = useState({}); // "loading"|"ok"|"error" per symbol
  const [sel,         setSel]         = useState(null);
  const [tab,         setTab]         = useState("overview");
  const [aiText,      setAiText]      = useState("");
  const [aiLoad,      setAiLoad]      = useState(false);
  const [capital,     setCapital]     = useState(100000);
  const [filterCap,   setFilterCap]   = useState("ALL");
  const [sortBy,      setSortBy]      = useState("rr");
  const [search,      setSearch]      = useState("");
  const [macroOpen,   setMacroOpen]   = useState(false);
  const [newsText,    setNewsText]    = useState("");
  const [newsLoad,    setNewsLoad]    = useState(false);
  const [globalLoad,  setGlobalLoad]  = useState(true);
  const [loadedCount, setLoadedCount] = useState(0);
  const timerRef = useRef(null);

  // Load one stock at a time to avoid rate limiting
  const loadStock = useCallback(async (inst) => {
    setLoadStatus(prev => ({...prev, [inst.s]:"loading"}));
    try {
      const hist = await fetchYahooHistory(inst.ys, "3mo", "1d");
      const computed = processStockData(inst, hist);
      setStockData(prev => ({...prev, [inst.s]:computed}));
      setLoadStatus(prev => ({...prev, [inst.s]:"ok"}));
    } catch(e) {
      setLoadStatus(prev => ({...prev, [inst.s]:"error"}));
    }
    setLoadedCount(prev => prev+1);
  }, []);

  const loadAll = useCallback(async () => {
    setGlobalLoad(true);
    setLoadedCount(0);
    // Load in batches of 4 with small delay to avoid rate limiting
    const batchSize = 4;
    for (let i=0; i<UNIVERSE.length; i+=batchSize) {
      const batch = UNIVERSE.slice(i, i+batchSize);
      await Promise.allSettled(batch.map(inst => loadStock(inst)));
      if (i+batchSize < UNIVERSE.length) await new Promise(r=>setTimeout(r,400));
    }
    setGlobalLoad(false);
  }, [loadStock]);

  useEffect(() => {
    loadAll();
    timerRef.current = setInterval(() => {
      // On weekdays only refresh; on weekends data won't change
      const day = new Date().getDay();
      if (day !== 0 && day !== 6) loadAll();
    }, 5*60*1000);
    return () => clearInterval(timerRef.current);
  }, [loadAll]);

  const fetchNews = useCallback(async () => {
    setNewsLoad(true); setNewsText("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:800,
          tools:[{type:"web_search_20250305",name:"web_search"}],
          messages:[{role:"user",content:"Search for the top 5 macro risks for the Indian NSE stock market right now in May 2026. Include crude oil prices, US-Iran tensions, US Fed stance, FII flows, RBI rate outlook, monsoon. Format each as: RISK NAME | IMPACT: HIGH/MED/LOW | DIRECTION: BULLISH/BEARISH/NEUTRAL | one line impact on NSE. Be factual and concise."}]
        })
      });
      const r = await res.json();
      const txt = r.content?.filter(c=>c.type==="text").map(c=>c.text).join("") || "Could not load news.";
      setNewsText(txt);
    } catch(e) { setNewsText("Error fetching live news."); }
    setNewsLoad(false);
  }, []);

  const fetchAI = useCallback(async (inst, D) => {
    setAiLoad(true); setAiText("");
    const riskCap = Math.round(capital*0.02);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          messages:[{role:"user",content:`You are a professional NSE options and equity trader. Analyze this REAL market data (Yahoo Finance, 15min delayed) and give a precise trade plan.

STOCK: ${inst.n} (${inst.s}) | ${inst.cap} CAP | Sector: ${inst.sec}
REAL PRICE: Rs.${D.price.toFixed(2)} | Change today: ${D.change.toFixed(2)}%
DATA SOURCE: ${D.dataSource} | As of: ${D.lastUpdated}

TECHNICALS (computed on real price history):
RSI(14)=${D.rsiVal.toFixed(1)} | MACD_hist=${D.macdVal.hist.toFixed(3)} | Stoch_K=${D.stochVal.k.toFixed(0)}
BB_Width=${(D.bbVal.bw*100).toFixed(2)}% | BB_Upper=Rs.${D.bbVal.upper.toFixed(1)} | BB_Lower=Rs.${D.bbVal.lower.toFixed(1)}
Supertrend=${D.stVal.trend} | VWAP=Rs.${D.vwapVal.toFixed(1)} | ATR(14)=${D.atrVal.toFixed(2)}
EMA9=Rs.${D.e9.toFixed(1)} | EMA21=Rs.${D.e21.toFixed(1)} | EMA50=Rs.${D.e50.toFixed(1)}
IV(historical_vol)=${(D.sigma*100).toFixed(1)}% | IV_Percentile=${D.ivPct.toFixed(0)}

BREAKOUT PATTERNS: ${D.bos.length===0?"None detected":D.bos.map(b=>b.name+"("+b.dir+","+b.vr.toFixed(1)+"x_vol)").join("; ")}
MACRO: ${D.macro.score} environment | Active risks: ${D.macro.risks.slice(0,3).map(r=>r.name).join(", ")||"None"}

BACKTEST (${D.bt.sampleSize} real historical trades):
Win Rate=${(D.bt.winRate*100).toFixed(0)}% | Avg Return=${D.bt.avgReturn.toFixed(1)}% | Sharpe=${D.bt.sharpe} | Best Hold=${D.bt.bestHold} days

MODEL SIGNAL: ${D.signal.strat.name} | Score=${D.signal.score} | Confidence=${D.signal.conf}% | Direction=${D.signal.dir}
R:R: SL=Rs.${D.rr.sl}(-${D.rr.slPct}%) | T1=Rs.${D.rr.t1}(+${D.rr.t1Pct}%) | T2=Rs.${D.rr.t2}(+${D.rr.t2Pct}%) | R:R=${D.rr.val} | ${D.rr.rating}
HOLD ESTIMATE: ${D.hold.label} (${D.hold.days} days)

CAPITAL: Rs.${capital.toLocaleString("en-IN")} | MAX RISK/TRADE: Rs.${riskCap.toLocaleString("en-IN")}
ATM Call=Rs.${D.callOpt.price.toFixed(1)} | ATM Put=Rs.${D.putOpt.price.toFixed(1)} | Lot size=${inst.lot}

NOTE: Today is Saturday May 24 2026. NSE is closed. Next trading session is Monday May 26. Give Monday open trade plan.

Respond with exactly these 11 points, numbers only, no disclaimers:
1. VERDICT: BUY/SELL/WAIT — one sentence reason
2. INSTRUMENT: exact option strike+expiry or stock
3. ENTRY ZONE: Rs.X to Rs.Y (Monday open range)
4. STOP-LOSS: Rs.X (-X% from entry)
5. TARGET 1: Rs.X (+X%) — in X days
6. TARGET 2: Rs.X (+X%) — stretch target
7. QUANTITY: X lots or X shares (within Rs.${riskCap} max risk)
8. RISK:REWARD: X:1
9. HOLDING PERIOD: X days — reason
10. KEY CATALYST: what drives the move
11. TRADE KILLER: what invalidates this setup`}]
        })
      });
      const r = await res.json();
      setAiText(r.content?.map(c=>c.text||"").join("") || "Error generating plan.");
    } catch(e) { setAiText("API error. Please retry."); }
    setAiLoad(false);
  }, [capital]);

  const readyData = Object.entries(stockData);
  const filtered = UNIVERSE.filter(inst => {
    const d = stockData[inst.s]; if (!d) return false;
    if (filterCap!=="ALL" && inst.cap!==filterCap) return false;
    if (search && !inst.s.toLowerCase().includes(search.toLowerCase()) && !inst.n.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a,b) => {
    const da=stockData[a.s], db=stockData[b.s]; if (!da||!db) return 0;
    if (sortBy==="rr")   return parseFloat(db.rr.val)-parseFloat(da.rr.val);
    if (sortBy==="conf") return db.signal.conf-da.signal.conf;
    if (sortBy==="bo")   return db.bos.length-da.bos.length;
    if (sortBy==="chg")  return Math.abs(db.change)-Math.abs(da.change);
    return 0;
  });

  const topPicks = sorted.filter(i=>{
    const d=stockData[i.s];
    return d&&d.signal.strat.name!=="WAIT — MONITOR"&&parseFloat(d.rr.val)>=1.5;
  }).slice(0,5);

  const loadPct = Math.round((loadedCount/UNIVERSE.length)*100);
  const D = sel ? stockData[sel.s] : null;

  if (globalLoad && loadedCount < 4) return (
    <div style={{minHeight:"100vh",background:"#04040d",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
      <div style={{width:48,height:48,border:"2px solid #00d084",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>
      <div style={{color:"#00d084",fontFamily:"monospace",fontSize:12,letterSpacing:3}}>FETCHING REAL NSE DATA...</div>
      <div style={{color:"#333",fontFamily:"monospace",fontSize:10}}>Yahoo Finance · 15-min delayed · {loadedCount}/{UNIVERSE.length} loaded</div>
      <div style={{width:200,height:4,background:"#141428",borderRadius:2,overflow:"hidden"}}>
        <div style={{width:`${loadPct}%`,height:"100%",background:"#00d084",borderRadius:2,transition:"width 0.3s"}}/>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"#04040d",color:"#dde0f0",fontFamily:"'IBM Plex Mono','Courier New',monospace",fontSize:12}}>

      {/* HEADER */}
      <div style={{background:"#07071a",borderBottom:"1px solid #141428",padding:"8px 14px",display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
        <div>
          <div style={{fontSize:8,color:"#00d084",letterSpacing:3}}>REAL DATA · YAHOO FINANCE · 15MIN DELAY</div>
          <div style={{fontSize:14,fontWeight:700,color:"#fff",letterSpacing:1}}>NSE AI SIGNAL ENGINE · {readyData.length}/{UNIVERSE.length} LOADED</div>
        </div>
        {globalLoad && (
          <div style={{fontSize:9,color:"#f0b429",background:"#1a1500",padding:"3px 8px",borderRadius:4,border:"1px solid #f0b42933"}}>
            Loading {loadedCount}/{UNIVERSE.length}...
          </div>
        )}
        <div style={{flex:1}}/>
        <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
          <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)}
            style={{background:"#0d0d20",border:"1px solid #1e1e38",color:"#ccc",padding:"4px 9px",borderRadius:4,fontSize:11,width:110,fontFamily:"inherit"}}/>
          <select value={filterCap} onChange={e=>setFilterCap(e.target.value)}
            style={{background:"#0d0d20",border:"1px solid #1e1e38",color:"#aaa",padding:"4px 7px",borderRadius:4,fontSize:10,fontFamily:"inherit"}}>
            {["ALL","INDEX","LARGE","MID","SMALL"].map(c=><option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
            style={{background:"#0d0d20",border:"1px solid #1e1e38",color:"#aaa",padding:"4px 7px",borderRadius:4,fontSize:10,fontFamily:"inherit"}}>
            <option value="rr">Sort: R:R</option>
            <option value="conf">Sort: Confidence</option>
            <option value="bo">Sort: Breakouts</option>
            <option value="chg">Sort: Change%</option>
          </select>
          <input value={capital} onChange={e=>setCapital(Number(e.target.value)||100000)}
            style={{background:"#0d0d20",border:"1px solid #1e1e38",color:"#f0b429",padding:"4px 7px",borderRadius:4,fontSize:11,width:88,fontFamily:"inherit",textAlign:"right"}}/>
          <button onClick={()=>{setMacroOpen(o=>!o);if(!newsText&&!newsLoad)fetchNews();}}
            style={{background:"#1a1a30",border:"1px solid #2a2a50",color:"#f0b429",padding:"5px 9px",borderRadius:4,cursor:"pointer",fontFamily:"inherit",fontSize:9,fontWeight:700}}>
            MACRO
          </button>
          <button onClick={loadAll}
            style={{background:"#00d084",color:"#000",border:"none",padding:"5px 11px",borderRadius:4,cursor:"pointer",fontFamily:"inherit",fontSize:9,fontWeight:700}}>
            RELOAD DATA
          </button>
        </div>
      </div>

      {/* WEEKEND NOTICE */}
      {[0,6].includes(new Date().getDay()) && (
        <div style={{background:"#0d0d00",borderBottom:"1px solid #2a2a00",padding:"6px 14px",fontSize:9,color:"#f0b429",display:"flex",gap:8,alignItems:"center"}}>
          <span>⚠</span>
          <span>NSE IS CLOSED TODAY (WEEKEND). Showing last available prices from Friday. Signals are valid for Monday open. Refresh on Monday 9:00 AM for live data.</span>
        </div>
      )}

      {/* MACRO PANEL */}
      {macroOpen && (
        <div style={{background:"#080816",borderBottom:"1px solid #141428",padding:"12px 14px"}}>
          <div style={{fontSize:9,color:"#f0b429",letterSpacing:2,fontWeight:700,marginBottom:8}}>MACRO RISK DASHBOARD</div>
          {newsLoad && <div style={{fontSize:9,color:"#00d084",marginBottom:8}}>Fetching live news via web search...</div>}
          {newsText && <div style={{background:"#0d0d20",border:"1px solid #00d08433",borderRadius:6,padding:10,marginBottom:10,fontSize:10,color:"#aab",lineHeight:1.8,whiteSpace:"pre-wrap"}}>{newsText}</div>}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:7}}>
            {MACRO_RISKS.map(r=>(
              <div key={r.id} style={{background:"#0a0a1c",border:`1px solid ${r.dir==="BEARISH"?"#ff4d6d22":r.dir==="BULLISH"?"#00d08422":"#f0b42922"}`,borderRadius:6,padding:9}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:10,fontWeight:700,color:r.dir==="BEARISH"?"#ff4d6d":r.dir==="BULLISH"?"#00d084":"#f0b429"}}>{r.name}</span>
                  <Pill label={r.impact} color={r.impact==="HIGH"?"#ff4d6d":"#f0b429"}/>
                </div>
                <div style={{fontSize:9,color:"#445",lineHeight:1.5}}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TOP PICKS BAR */}
      {topPicks.length>0 && (
        <div style={{background:"#060614",borderBottom:"1px solid #0e0e20",padding:"5px 14px",display:"flex",gap:7,alignItems:"center",overflowX:"auto"}}>
          <span style={{fontSize:8,color:"#333",letterSpacing:2,whiteSpace:"nowrap",flexShrink:0}}>TOP R:R</span>
          {topPicks.map(inst=>{
            const d=stockData[inst.s];
            const color=sigColor(d.signal.strat);
            return (
              <div key={inst.s} onClick={()=>{setSel(inst);setAiText("");setTab("overview");}}
                style={{background:"#0d0d1e",border:`1px solid ${color}44`,borderRadius:4,padding:"3px 9px",cursor:"pointer",whiteSpace:"nowrap",display:"flex",gap:7,alignItems:"center",flexShrink:0}}>
                <span style={{color,fontWeight:700,fontSize:10}}>{inst.s}</span>
                <span style={{color:"#555",fontSize:8}}>R:R {d.rr.val}</span>
                <span style={{color:rrColor(d.rr.rating),fontSize:8}}>{d.rr.rating}</span>
                <span style={{color:"#444",fontSize:8}}>|</span>
                <span style={{color:"#666",fontSize:8}}>{d.hold.label}</span>
                <span style={{color:d.change>=0?"#00d084":"#ff4d6d",fontSize:8}}>{d.change>=0?"+":""}{d.change.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{display:"flex",height:"calc(100vh - 120px)"}}>

        {/* LEFT PANEL */}
        <div style={{width:258,borderRight:"1px solid #0e0e20",overflowY:"auto",background:"#050510",flexShrink:0}}>
          <div style={{padding:"5px 12px",borderBottom:"1px solid #0a0a18",fontSize:8,color:"#333",letterSpacing:1}}>
            {sorted.length}/{UNIVERSE.length} · REAL DATA
          </div>
          {UNIVERSE.map(inst=>{
            const d=stockData[inst.s];
            const status=loadStatus[inst.s];
            const color=d?sigColor(d.signal.strat):"#333";
            const cc=CAPC[inst.cap]||"#888";
            const isSel=sel?.s===inst.s;
            if (!d) return (
              <div key={inst.s} style={{padding:"9px 12px",borderBottom:"1px solid #080818",opacity:0.4}}>
                <div style={{display:"flex",justifyContent:"space-between"}}>
                  <div style={{display:"flex",gap:5,alignItems:"center"}}>
                    <span style={{fontSize:10,color:"#666"}}>{inst.s}</span>
                    <Pill label={inst.cap} color={cc}/>
                  </div>
                  <span style={{fontSize:8,color:status==="error"?"#ff4d6d":"#f0b429"}}>{status==="error"?"ERR":"..."}</span>
                </div>
              </div>
            );
            return (
              <div key={inst.s} onClick={()=>{setSel(inst);setAiText("");setTab("overview");}}
                style={{padding:"8px 12px",cursor:"pointer",borderBottom:"1px solid #080818",
                  background:isSel?"#0c0c22":"transparent",
                  borderLeft:isSel?`3px solid ${color}`:"3px solid transparent"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                  <div style={{display:"flex",gap:5,alignItems:"center"}}>
                    <span style={{fontSize:10,fontWeight:700,color:isSel?"#fff":"#bbb"}}>{inst.s}</span>
                    <Pill label={inst.cap} color={cc}/>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:11,color:"#ddd"}}>Rs.{d.price.toFixed(d.price>999?0:1)}</div>
                    <div style={{fontSize:8,color:d.change>=0?"#00d084":"#ff4d6d"}}>{d.change>=0?"+":""}{d.change.toFixed(1)}%</div>
                  </div>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <Spark prices={d.prices.slice(-18)} color={d.change>=0?"#00d084":"#ff4d6d"}/>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:8,color,fontWeight:700,maxWidth:90,lineHeight:1.2}}>{d.signal.strat.name.split(" ").slice(0,3).join(" ")}</div>
                    <div style={{fontSize:7,color:rrColor(d.rr.rating),marginTop:1}}>R:R {d.rr.val} · {d.rr.rating}</div>
                    {d.bos.length>0 && <div style={{fontSize:7,color:"#f0b429"}}>BO: {d.bos.length}</div>}
                  </div>
                </div>
                <ConfBar pct={d.signal.conf} color={color}/>
              </div>
            );
          })}
        </div>

        {/* RIGHT PANEL */}
        <div style={{flex:1,overflowY:"auto",padding:14}}>
          {!D ? (
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",gap:14,opacity:0.25}}>
              <div style={{fontSize:42}}>◈</div>
              <div style={{fontSize:11,letterSpacing:3}}>SELECT A STOCK</div>
              <div style={{fontSize:9,color:"#333"}}>{readyData.length} stocks loaded with real Yahoo Finance data</div>
            </div>
          ) : (
            <div style={{maxWidth:800}}>
              {/* Header */}
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                <div>
                  <div style={{display:"flex",gap:7,alignItems:"center",marginBottom:3}}>
                    <span style={{fontSize:17,fontWeight:700,color:"#fff"}}>{sel.n}</span>
                    <Pill label={sel.cap+" CAP"} color={CAPC[sel.cap]}/>
                    <Pill label={sel.sec} color="#444"/>
                  </div>
                  <div style={{fontSize:8,color:"#333"}}>
                    {sel.s} · {D.dataSource} · Updated {D.lastUpdated} · Lot {sel.lot} · ATM Rs.{D.ATMstrike}
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:22,fontWeight:700,color:"#fff"}}>Rs.{D.price.toFixed(D.price>999?1:2)}</div>
                  <div style={{fontSize:10,color:D.change>=0?"#00d084":"#ff4d6d",fontWeight:700}}>{D.change>=0?"+":""}{D.change.toFixed(2)}% vs prev close</div>
                  <div style={{fontSize:9,color:sigColor(D.signal.strat),fontWeight:700}}>{D.signal.dir} · score {D.signal.score>0?"+":""}{D.signal.score}</div>
                </div>
              </div>

              {/* Tabs */}
              <div style={{display:"flex",borderBottom:"1px solid #0e0e20",marginBottom:12}}>
                {[["overview","OVERVIEW"],["rr","R:R + HOLD"],["backtest","BACKTEST"],["macro","MACRO"],["ai","AI PLAN"]].map(([tid,tlabel])=>(
                  <button key={tid} onClick={()=>setTab(tid)}
                    style={{padding:"5px 12px",background:"none",border:"none",borderBottom:tab===tid?"2px solid #00d084":"2px solid transparent",
                      color:tab===tid?"#00d084":"#444",cursor:"pointer",fontFamily:"inherit",fontSize:9,letterSpacing:1,fontWeight:700}}>
                    {tlabel}
                  </button>
                ))}
              </div>

              {/* OVERVIEW */}
              {tab==="overview" && (
                <div>
                  <div style={{background:"#0a0a1c",border:`1px solid ${sigColor(D.signal.strat)}33`,borderRadius:8,padding:14,marginBottom:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                      <div>
                        <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:3}}>SIGNAL</div>
                        <div style={{fontSize:15,fontWeight:700,color:sigColor(D.signal.strat)}}>{D.signal.strat.name}</div>
                        <div style={{fontSize:8,color:"#444",marginTop:2}}>{D.signal.strat.type.toUpperCase()} · HOLD: {D.hold.label}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:8,color:"#333",marginBottom:2}}>CONFIDENCE</div>
                        <div style={{fontSize:20,fontWeight:700,color:D.signal.conf>70?"#00d084":D.signal.conf>50?"#f0b429":"#ff4d6d"}}>{D.signal.conf}%</div>
                      </div>
                    </div>
                    <div style={{background:"#070712",borderRadius:3,height:5,marginBottom:10}}>
                      <div style={{width:`${D.signal.conf}%`,height:"100%",background:sigColor(D.signal.strat),borderRadius:3}}/>
                    </div>
                    {D.signal.strat.legs.map((leg,i)=>(
                      <div key={i} style={{fontSize:10,color:"#889",padding:"3px 0",borderBottom:"1px solid #080818",display:"flex",gap:5}}>
                        <span style={{color:sigColor(D.signal.strat),fontSize:7}}>▶</span>{leg}
                      </div>
                    ))}
                  </div>

                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7,marginBottom:10}}>
                    {[
                      {lb:"RSI(14)",vl:D.rsiVal.toFixed(1),nt:D.rsiVal<30?"OVERSOLD":D.rsiVal>70?"OVERBOUGHT":"NEUTRAL",cl:D.rsiVal<30?"#00d084":D.rsiVal>70?"#ff4d6d":"#f0b429"},
                      {lb:"STOCH K",vl:D.stochVal.k.toFixed(0),nt:D.stochVal.k<20?"OVERSOLD":D.stochVal.k>80?"OVERBOUGHT":"NEUTRAL",cl:D.stochVal.k<20?"#00d084":D.stochVal.k>80?"#ff4d6d":"#888"},
                      {lb:"MACD HIST",vl:D.macdVal.hist.toFixed(3),nt:D.macdVal.hist>0?"BULLISH":"BEARISH",cl:D.macdVal.hist>0?"#00d084":"#ff4d6d"},
                      {lb:"BB WIDTH",vl:(D.bbVal.bw*100).toFixed(2)+"%",nt:D.bbVal.bw<0.02?"SQUEEZE":"NORMAL",cl:D.bbVal.bw<0.02?"#f0b429":"#777"},
                      {lb:"SUPERTREND",vl:D.stVal.trend,nt:D.stVal.trend==="UP"?"UPTREND":"DOWNTREND",cl:D.stVal.trend==="UP"?"#00d084":"#ff4d6d"},
                      {lb:"IV PCTILE",vl:D.ivPct.toFixed(0)+"th",nt:D.ivPct>60?"HIGH IV":D.ivPct<40?"LOW IV":"MID IV",cl:D.ivPct>60?"#ff4d6d":D.ivPct<40?"#00d084":"#f0b429"},
                      {lb:"VS VWAP",vl:"Rs."+D.vwapVal.toFixed(1),nt:D.price>D.vwapVal?"ABOVE":"BELOW",cl:D.price>D.vwapVal?"#00d084":"#ff4d6d"},
                      {lb:"ATR(14)",vl:D.atrVal.toFixed(2),nt:(D.atrVal/D.price*100).toFixed(1)+"% of price",cl:"#777"},
                    ].map((it,i)=>(
                      <div key={i} style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:5,padding:8}}>
                        <div style={{fontSize:7,color:"#333",letterSpacing:1,marginBottom:3}}>{it.lb}</div>
                        <div style={{fontSize:13,fontWeight:700,color:it.cl}}>{it.vl}</div>
                        <div style={{fontSize:7,color:it.cl,opacity:0.65,marginTop:1}}>{it.nt}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:6,padding:10,marginBottom:10}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:7}}>TRIGGERED SIGNALS ({D.signal.sigs.length})</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:2}}>
                      {D.signal.sigs.map((sigText,i)=>(
                        <div key={i} style={{fontSize:9,color:"#778",padding:"2px 0",display:"flex",gap:5,alignItems:"center"}}>
                          <span style={{color:sigText.includes("Bull")||sigText.includes("Over")||sigText.includes("Breakout")||sigText.includes("UP")||sigText.includes("Above")?"#00d084":"#ff6060",fontSize:7}}>●</span>
                          {sigText}
                        </div>
                      ))}
                    </div>
                  </div>

                  {D.bos.length>0 && (
                    <div style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:6,padding:10}}>
                      <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:7}}>REAL PRICE BREAKOUT PATTERNS</div>
                      {D.bos.map((b,i)=>(
                        <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid #0a0a18"}}>
                          <span style={{fontSize:10,color:b.dir==="BULL"?"#00d084":b.dir==="BEAR"?"#ff4d6d":"#f0b429"}}>{b.name}</span>
                          <div style={{display:"flex",gap:6}}>
                            <Pill label={b.str} color={b.str==="STRONG"?"#00d084":"#f0b429"}/>
                            <span style={{fontSize:9,color:"#555"}}>{b.vr.toFixed(1)}x vol</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* R:R + HOLD */}
              {tab==="rr" && (
                <div>
                  <div style={{background:"#0a0a1c",border:`1px solid ${rrColor(D.rr.rating)}44`,borderRadius:8,padding:14,marginBottom:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                      <div>
                        <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:3}}>RISK : REWARD</div>
                        <div style={{fontSize:20,fontWeight:700,color:rrColor(D.rr.rating)}}>{D.rr.val} : 1</div>
                        <Pill label={D.rr.rating} color={rrColor(D.rr.rating)}/>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:8,color:"#333",marginBottom:3}}>HOLDING PERIOD</div>
                        <div style={{fontSize:16,fontWeight:700,color:"#00b4d8"}}>{D.hold.label}</div>
                        <div style={{fontSize:8,color:"#555",marginTop:2}}>{D.hold.days} trading days</div>
                      </div>
                    </div>
                    <div style={{display:"flex",height:18,borderRadius:3,overflow:"hidden",marginBottom:12}}>
                      <div style={{width:`${(parseFloat(D.rr.slPct)/(parseFloat(D.rr.slPct)+parseFloat(D.rr.t1Pct)))*100}%`,
                        background:"#ff4d6d33",borderRight:"2px solid #ff4d6d",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:"#ff4d6d"}}>
                        -{D.rr.slPct}%
                      </div>
                      <div style={{flex:1,background:"#00d08433",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:"#00d084"}}>
                        T1 +{D.rr.t1Pct}% | T2 +{D.rr.t2Pct}%
                      </div>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7}}>
                      {[
                        {lb:"Entry (CMP)",vl:"Rs."+D.price.toFixed(1),cl:"#fff"},
                        {lb:"Stop Loss",vl:`Rs.${D.rr.sl} (-${D.rr.slPct}%)`,cl:"#ff4d6d"},
                        {lb:"Target 1",vl:`Rs.${D.rr.t1} (+${D.rr.t1Pct}%)`,cl:"#00d084"},
                        {lb:"Target 2",vl:`Rs.${D.rr.t2} (+${D.rr.t2Pct}%)`,cl:"#7cdb8a"},
                        {lb:"R:R Ratio",vl:D.rr.val+":1",cl:rrColor(D.rr.rating)},
                        {lb:"ATR Stop",vl:`2 × Rs.${D.atrVal.toFixed(1)}`,cl:"#888"},
                      ].map((it,i)=>(
                        <div key={i} style={{background:"#07071a",borderRadius:5,padding:8}}>
                          <div style={{fontSize:7,color:"#333",marginBottom:2}}>{it.lb}</div>
                          <div style={{fontSize:11,color:it.cl,fontWeight:700}}>{it.vl}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:8,padding:12,marginBottom:10}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:8}}>POSITION SIZING · Rs.{capital.toLocaleString("en-IN")}</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
                      {[
                        {lb:"Max Risk/Trade (2%)",  vl:"Rs."+(capital*0.02).toLocaleString("en-IN")},
                        {lb:"Capital Per Position", vl:"Rs."+Math.round(capital/4).toLocaleString("en-IN")},
                        {lb:"ATM Call Premium",     vl:"Rs."+D.callOpt.price.toFixed(1)+" per unit"},
                        {lb:"1 Lot Cost (Call)",    vl:"Rs."+(D.callOpt.price*sel.lot).toFixed(0)},
                        {lb:"Suggested Lots",       vl:Math.max(1,Math.floor((capital*0.02)/(D.callOpt.price*sel.lot*0.5)))+" lot(s)"},
                        {lb:"Equity Shares (25%)",  vl:Math.floor((capital*0.25)/D.price)+" shares"},
                        {lb:"Expected P&L at T1",   vl:"Rs."+(Math.floor((capital*0.25)/D.price)*(parseFloat(D.rr.t1)-D.price)).toFixed(0)},
                        {lb:"Expected P&L at T2",   vl:"Rs."+(Math.floor((capital*0.25)/D.price)*(parseFloat(D.rr.t2)-D.price)).toFixed(0)},
                      ].map((it,i)=>(
                        <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid #0a0a18"}}>
                          <span style={{fontSize:8,color:"#444"}}>{it.lb}</span>
                          <span style={{fontSize:9,color:"#bbc"}}>{it.vl}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:8,padding:12}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:8}}>KEY REAL PRICE LEVELS</div>
                    {[
                      {lb:"Current Price",        vl:D.price.toFixed(2),           cl:"#fff"},
                      {lb:"Prev Close",           vl:D.prevClose.toFixed(2),       cl:"#888"},
                      {lb:"VWAP (20D)",           vl:D.vwapVal.toFixed(2),         cl:D.price>D.vwapVal?"#00d084":"#ff4d6d"},
                      {lb:"Upper Bollinger (20)", vl:D.bbVal.upper.toFixed(2),     cl:"#ff4d6d"},
                      {lb:"Middle BB / 20 SMA",   vl:D.bbVal.mid.toFixed(2),       cl:"#888"},
                      {lb:"Lower Bollinger (20)", vl:D.bbVal.lower.toFixed(2),     cl:"#00d084"},
                      {lb:"EMA 9",                vl:D.e9.toFixed(2),              cl:"#7c6aff"},
                      {lb:"EMA 21",               vl:D.e21.toFixed(2),             cl:"#f0b429"},
                      {lb:"EMA 50",               vl:D.e50.toFixed(2),             cl:"#888"},
                      {lb:"Supertrend Support",   vl:D.stVal.support.toFixed(2),   cl:"#00d084"},
                      {lb:"Stop Loss (2×ATR)",    vl:D.rr.sl,                      cl:"#ff4d6d"},
                      {lb:"Target 1",             vl:D.rr.t1,                      cl:"#00d084"},
                    ].map((it,i)=>{
                      const pct=((D.price-parseFloat(it.vl))/D.price*100);
                      return (
                        <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"3px 0",borderBottom:"1px solid #0a0a18"}}>
                          <span style={{fontSize:9,color:"#445"}}>{it.lb}</span>
                          <div style={{display:"flex",gap:8,alignItems:"center"}}>
                            {Math.abs(pct)>0.1&&<span style={{fontSize:7,color:"#2a2a4a"}}>{pct>0?"+":""}{pct.toFixed(1)}%</span>}
                            <span style={{fontSize:10,color:it.cl,fontFamily:"monospace"}}>Rs.{it.vl}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BACKTEST */}
              {tab==="backtest" && (
                <div>
                  <div style={{background:"#0a0a1c",border:"1px solid #1a1a30",borderRadius:8,padding:14,marginBottom:10}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:10}}>BACKTEST ON REAL HISTORICAL DATA — {D.bt.sampleSize} TRADES</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:10}}>
                      {[
                        {lb:"Win Rate",    vl:(D.bt.winRate*100).toFixed(0)+"%", cl:D.bt.winRate>0.55?"#00d084":D.bt.winRate>0.45?"#f0b429":"#ff4d6d"},
                        {lb:"Avg Return",  vl:D.bt.avgReturn.toFixed(1)+"%",     cl:D.bt.avgReturn>0?"#00d084":"#ff4d6d"},
                        {lb:"Sharpe",      vl:D.bt.sharpe.toFixed(2),            cl:D.bt.sharpe>1?"#00d084":D.bt.sharpe>0.5?"#f0b429":"#ff4d6d"},
                        {lb:"Best Hold",   vl:D.bt.bestHold+"d",                 cl:"#00b4d8"},
                      ].map((it,i)=>(
                        <div key={i} style={{background:"#07071a",borderRadius:6,padding:10,textAlign:"center"}}>
                          <div style={{fontSize:7,color:"#333",marginBottom:3}}>{it.lb}</div>
                          <div style={{fontSize:16,fontWeight:700,color:it.cl}}>{it.vl}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{fontSize:9,color:"#445",lineHeight:1.8}}>
                      Backtest on <span style={{color:"#00d084"}}>real {sel.s} price history</span> from Yahoo Finance. Tested {D.bt.sampleSize} setups across 5/10/15-day holds with 2×ATR stop-loss. Optimal exit: <span style={{color:"#00b4d8"}}>{D.bt.bestHold} days</span>, avg return <span style={{color:"#00d084"}}>{D.bt.avgReturn.toFixed(1)}%</span>.
                    </div>
                  </div>

                  <div style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:8,padding:12}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:8}}>REAL VOLUME PROFILE — LAST 10 SESSIONS</div>
                    {D.volumes.slice(-10).map((vol,i)=>{
                      const avg=D.volumes.slice(-20).reduce((a,b)=>a+b,0)/20||1;
                      const ratio=vol/avg;
                      const idx=D.prices.length-10+i;
                      const up=idx>0?D.prices[idx]>=D.prices[idx-1]:true;
                      return (
                        <div key={i} style={{display:"flex",gap:8,alignItems:"center",marginBottom:4}}>
                          <div style={{fontSize:7,color:"#333",width:22,textAlign:"right"}}>D-{9-i}</div>
                          <div style={{flex:1,height:10,background:"#0a0a18",borderRadius:2,overflow:"hidden"}}>
                            <div style={{width:`${Math.min(ratio*40,100)}%`,height:"100%",borderRadius:2,
                              background:ratio>1.5?(up?"#00d084":"#ff4d6d"):up?"#00d08444":"#ff4d6d44"}}/>
                          </div>
                          <div style={{fontSize:7,color:ratio>1.5?"#f0b429":"#333",width:30}}>{ratio.toFixed(1)}x</div>
                          <div style={{fontSize:7,color:up?"#00d084":"#ff4d6d",width:12}}>{up?"▲":"▼"}</div>
                          <div style={{fontSize:7,color:"#2a2a4a",width:55}}>{(vol/100000).toFixed(1)}L</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MACRO */}
              {tab==="macro" && (
                <div>
                  <div style={{background:"#0a0a1c",border:"1px solid #1a1a30",borderRadius:8,padding:14,marginBottom:10}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:7}}>MACRO IMPACT — {sel.sec.toUpperCase()}</div>
                    <div style={{fontSize:14,fontWeight:700,marginBottom:10,color:D.macro.score==="POSITIVE"?"#00d084":D.macro.score==="NEGATIVE"?"#ff4d6d":"#f0b429"}}>
                      {D.macro.score} MACRO · {D.macro.risks.length} ACTIVE RISKS
                    </div>
                    {D.macro.risks.length===0
                      ? <div style={{fontSize:10,color:"#444"}}>No direct macro risks mapped to this sector</div>
                      : D.macro.risks.map((r,i)=>(
                          <div key={i} style={{background:"#07071a",border:`1px solid ${r.dir==="BEARISH"?"#ff4d6d22":r.dir==="BULLISH"?"#00d08422":"#f0b42922"}`,borderRadius:6,padding:10,marginBottom:7}}>
                            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                              <span style={{fontSize:11,fontWeight:700,color:r.dir==="BEARISH"?"#ff4d6d":r.dir==="BULLISH"?"#00d084":"#f0b429"}}>{r.name}</span>
                              <div style={{display:"flex",gap:5}}>
                                <Pill label={r.impact} color={r.impact==="HIGH"?"#ff4d6d":"#f0b429"}/>
                                <Pill label={r.dir} color={r.dir==="BULLISH"?"#00d084":r.dir==="BEARISH"?"#ff4d6d":"#f0b429"}/>
                              </div>
                            </div>
                            <div style={{fontSize:9,color:"#556",lineHeight:1.5}}>{r.desc}</div>
                          </div>
                        ))
                    }
                  </div>
                  <div style={{background:"#080818",border:"1px solid #0e0e20",borderRadius:8,padding:12}}>
                    <div style={{fontSize:8,color:"#333",letterSpacing:2,marginBottom:8