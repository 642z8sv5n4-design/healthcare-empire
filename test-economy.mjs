import {initial,missions,services,costs} from './economy.js';
// Abstract economy simulation, not a browser or pathfinding test.
const s=initial();
for(const [name,key,goal,reward] of missions){
 if(key==='served'){while(s.served<goal){s.served++;s.money+=35;}}
 else if(key==='delivered'){s.delivered=Math.max(s.delivered,goal);}
 else if(key==='rooms'){while(s.rooms<goal){s.money-=services[s.rooms].cost;s.rooms++;}}
 else {while(s[key]<goal){s.money-=costs[key](s[key]);s[key]++;}}
 if(s.money<0)throw Error('Insufficient funds: '+name);
 s.money+=reward;s.mission++;
 console.log('OK',name,s.money);
}
console.log('Abstract missions completed:',s.mission);
