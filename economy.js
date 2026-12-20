// Economy and mission definitions
export const services=[
{name:'Consultation',cost:0,x:3,z:2,rate:35},
{name:'Pharmacie',cost:120,x:7,z:2,rate:48},
{name:'Radiologie',cost:220,x:11,z:2,rate:65},
{name:'Urgences',cost:350,x:3,z:6,rate:85},
{name:'Laboratoire',cost:500,x:7,z:6,rate:110},
{name:'Chirurgie',cost:750,x:11,z:6,rate:145},
{name:'Hospitalisation',cost:1000,x:3,z:10,rate:180},
{name:'Réanimation',cost:1400,x:7,z:10,rate:220},
{name:'Centre spécialisé',cost:2000,x:11,z:10,rate:280}];
export const missions=[
['Soigner 1 patient','served',1,40],['Livrer 2 fournitures','delivered',2,45],
['Soigner 3 patients','served',3,55],['Améliorer le joueur','speed',1,65],
['Recruter un soignant','staff',1,80],['Ouvrir la pharmacie','rooms',2,90],
['Soigner 10 patients','served',10,100],['Augmenter la capacité','capacity',2,100],
['Livrer 10 fournitures','delivered',10,120],['Ouvrir la radiologie','rooms',3,140],
['Soigner 20 patients','served',20,160],['Recruter 2 soignants','staff',2,180],
['Ouvrir les urgences','rooms',4,200],['Améliorer les soins','care',1,220],
['Soigner 40 patients','served',40,240],['Ouvrir le laboratoire','rooms',5,260],
['Ouvrir la chirurgie','rooms',6,300],['Recruter 4 soignants','staff',4,350],
['Ouvrir l’hospitalisation','rooms',7,400],['Soigner 100 patients','served',100,500]];
export const initial=()=>({money:100,served:0,delivered:0,rooms:1,staff:0,speed:0,capacity:1,care:0,mission:0,carry:0,stock:0,ready:0,patients:[],x:3,z:9,coins:0,last:Date.now()});
export const costs={speed:n=>50+n*65,capacity:n=>65+(n-1)*65,care:n=>80+n*80,staff:n=>90+n*70};
export const AdManager={mock:true,reward(type){return {type,coins:50,seconds:30}}};
