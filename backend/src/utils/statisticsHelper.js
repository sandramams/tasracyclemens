module.exports = {
    avg: (arr) => arr.reduce((a,b)=>a+b,0)/arr.length || 0,
    median: (arr) => { const s=[...arr].sort((a,b)=>a-b); const m=Math.floor(s.length/2); return s.length%2?s[m]:(s[m-1]+s[m])/2; }
};