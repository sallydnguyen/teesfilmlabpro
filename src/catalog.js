import { filmLooks } from './film-profiles.js';

export const bodies = [
  {id:'nikon-fm2',name:'Nikon FM2',brand:'Nikon',mount:'Nikon F',lens:'nikkor-50-14',sound:'fm2',finder:'slr',metering:'needle'},
  {id:'nikon-f2',name:'Nikon F2',brand:'Nikon',mount:'Nikon F',lens:'nikkor-50-14',sound:'f2',finder:'slr',metering:'needle'},
  {id:'canon-ae1',name:'Canon AE-1',brand:'Canon',mount:'Canon FD',lens:'canon-50-14',sound:'ae1',finder:'slr',metering:'needle'},
  {id:'leica-m6',name:'Leica M6',brand:'Leica',mount:'Leica M',lens:'summicron-50',sound:'m6',finder:'rangefinder',metering:'led'},
  {id:'contax-t2',name:'Contax T2',brand:'Contax',mount:'Contax T',lens:'planar-t2',sound:'t2',finder:'compact'},
  {id:'rollei-35s',name:'Rollei 35 S',brand:'Rollei',mount:'Fixed',lens:'sonnar-40',sound:'rollei',finder:'compact'},
  {id:'hasselblad-500cm',name:'Hasselblad 500C/M',brand:'Hasselblad',mount:'Hasselblad V',lens:'planar-80',sound:'hasselblad',finder:'medium'},
  {id:'pentax-k1000',name:'Pentax K1000',brand:'Pentax',mount:'Pentax K',lens:'smc-50',sound:'slr',finder:'slr',metering:'needle'},
  {id:'olympus-om1',name:'Olympus OM-1',brand:'Olympus',mount:'Olympus OM',lens:'zuiko-50',sound:'slr',finder:'slr',metering:'needle'},
  {id:'minolta-srt101',name:'Minolta SRT-101',brand:'Minolta',mount:'Minolta SR',lens:'rokkor-58',sound:'slr',finder:'slr',metering:'needle'},
  {id:'fuji-tx1',name:'Fujifilm TX-1',brand:'Fujifilm',mount:'Fuji TX',lens:'fuji-45',sound:'rangefinder',finder:'rangefinder'},
  {id:'olympus-penf',name:'Olympus Pen F · Half Frame',brand:'Olympus',mount:'Olympus Pen F',lens:'zuiko-38',sound:'half',halfFrame:true,finder:'half'}
];
export const lenses = [
  {id:'nikkor-50-14',name:'Nikkor 50mm f/1.4',mount:'Nikon F'},
  {id:'nikkor-28-28',name:'Nikkor 28mm f/2.8',mount:'Nikon F'},
  {id:'canon-50-14',name:'Canon FD 50mm f/1.4',mount:'Canon FD'},
  {id:'canon-28-28',name:'Canon FD 28mm f/2.8',mount:'Canon FD'},
  {id:'summicron-50',name:'Summicron-M 50mm f/2',mount:'Leica M'},
  {id:'summicron-35',name:'Summicron-M 35mm f/2',mount:'Leica M'},
  {id:'planar-t2',name:'Zeiss Sonnar 38mm f/2.8',mount:'Contax T'},
  {id:'sonnar-40',name:'Zeiss Sonnar 40mm f/2.8',mount:'Fixed'},
  {id:'planar-80',name:'Zeiss Planar 80mm f/2.8',mount:'Hasselblad V'},
  {id:'smc-50',name:'SMC Pentax 50mm f/1.4',mount:'Pentax K'},
  {id:'zuiko-50',name:'Zuiko 50mm f/1.8',mount:'Olympus OM'},
  {id:'rokkor-58',name:'Rokkor 58mm f/1.4',mount:'Minolta SR'},
  {id:'fuji-45',name:'Fujinon 45mm f/4',mount:'Fuji TX'},
  {id:'zuiko-38',name:'F.Zuiko 38mm f/1.8',mount:'Olympus Pen F'}
];
const filmDefaults = [
  {id:'portra-400',name:'Kodak Portra 400',iso:400,kind:'Color negative',warm:2,tint:0,saturation:.94,contrast:.94,grain:5,fade:0,blackLift:.012,shoulder:.24,matrix:[1.015,.002,-.017,-.003,1.005,-.002,.001,-.004,1.003],shadowTint:[.002,.001,.004],highlightTint:[.009,.004,-.004]},
  {id:'portra-160',name:'Kodak Portra 160',iso:160,kind:'Color negative',warm:1,tint:0,saturation:.91,contrast:.92,grain:2,fade:0,blackLift:.01,shoulder:.25,matrix:[1.008,.002,-.01,-.002,1.004,-.002,0,-.002,1.002],shadowTint:[.001,.001,.003],highlightTint:[.006,.003,-.003]},
  {id:'portra-800',name:'Kodak Portra 800',iso:800,kind:'Color negative',warm:2,tint:0,saturation:.96,contrast:.96,grain:9,fade:0,blackLift:.01,shoulder:.22,matrix:[1.014,.002,-.016,-.003,1.004,-.001,0,-.003,1.003],shadowTint:[.002,.001,.004],highlightTint:[.008,.004,-.004]},
  {id:'gold-200',name:'Kodak Gold 200',iso:200,kind:'Color negative',warm:5,tint:-1,saturation:1.08,contrast:1.04,grain:5,fade:0,blackLift:.004,shoulder:.14,matrix:[1.035,.003,-.025,.004,1.005,-.012,-.008,-.006,1.006],shadowTint:[-.002,.001,.004],highlightTint:[.018,.008,-.008]},
  {id:'colorplus-200',name:'Kodak ColorPlus 200',iso:200,kind:'Color negative',warm:3,tint:-1,saturation:1.03,contrast:1.025,grain:6,fade:0,blackLift:.003,shoulder:.13,matrix:[1.023,.002,-.018,.002,1.002,-.009,-.005,-.003,1.004],shadowTint:[-.001,.001,.003],highlightTint:[.012,.006,-.006]},
  {id:'ultramax-400',name:'Kodak UltraMax 400',iso:400,kind:'Color negative',warm:2,tint:-1,saturation:1.1,contrast:1.07,grain:9,fade:0,blackLift:.002,shoulder:.12,matrix:[1.02,.002,-.017,.002,1.003,-.008,-.004,-.004,1.01],shadowTint:[-.003,.001,.006],highlightTint:[.01,.006,-.005]},
  {id:'ektar-100',name:'Kodak Ektar 100',iso:100,kind:'Color negative',warm:1,tint:0,saturation:1.18,contrast:1.08,grain:1,fade:0,blackLift:0,shoulder:.12,matrix:[1.035,.004,-.026,-.005,1.008,-.003,-.004,-.004,1.012],shadowTint:[-.002,.001,.006],highlightTint:[.005,.003,-.002]},
  {id:'ektachrome-100',name:'Kodak Ektachrome E100',iso:100,kind:'Color reversal',warm:0,tint:0,saturation:1.06,contrast:1.045,grain:1,fade:0,blackLift:0,shoulder:.06,matrix:[1.008,0,-.008,0,1.004,-.004,-.004,0,1.008],shadowTint:[-.002,0,.004],highlightTint:[.002,.001,-.001]},
  {id:'tri-x-400',name:'Kodak Tri-X 400',iso:400,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.06,grain:11,fade:0,blackLift:.003,shoulder:.14,bwMix:[.27,.67,.06]},
  {id:'pro400h',name:'Fujifilm Pro 400H',iso:400,kind:'Color negative',warm:-1,tint:1,saturation:.9,contrast:.91,grain:4,fade:0,blackLift:.016,shoulder:.27,matrix:[1.003,.001,-.004,-.003,1.008,-.005,-.005,.006,1.012],shadowTint:[-.003,.004,.012],highlightTint:[.004,.005,.001]},
  {id:'superia-400',name:'Fujifilm Superia 400',iso:400,kind:'Color negative',warm:0,tint:0,saturation:1.04,contrast:1.035,grain:6,fade:0,blackLift:.004,shoulder:.16,matrix:[1.012,.002,-.014,.001,1.004,-.005,-.004,.001,1.006],shadowTint:[-.002,.002,.005],highlightTint:[.006,.002,-.002]},
  {id:'fujicolor-200',name:'Fujifilm Fujicolor 200',iso:200,kind:'Color negative',warm:2,tint:0,saturation:1.01,contrast:1.01,grain:4,fade:0,blackLift:.005,shoulder:.17,matrix:[1.014,.002,-.016,-.002,1.003,-.003,-.003,-.002,1.006],shadowTint:[-.001,.001,.004],highlightTint:[.009,.004,-.003]},
  {id:'velvia-50',name:'Fujifilm Velvia 50',iso:50,kind:'Color reversal',warm:0,tint:0,saturation:1.23,contrast:1.13,grain:1,fade:0,blackLift:0,shoulder:.045,matrix:[1.035,-.004,-.025,-.008,1.015,-.007,-.015,-.006,1.025],shadowTint:[-.006,-.002,.008],highlightTint:[.002,.002,0]},
  {id:'provia-100f',name:'Fujifilm Provia 100F',iso:100,kind:'Color reversal',warm:-1,tint:0,saturation:1.045,contrast:1.035,grain:1,fade:0,blackLift:0,shoulder:.08,matrix:[1.008,0,-.008,-.002,1.004,-.002,-.004,0,1.008],shadowTint:[-.002,0,.005],highlightTint:[.001,.002,.003]},
  {id:'cinestill-800t',name:'CineStill 800T',iso:800,kind:'Color negative',warm:-1,tint:0,saturation:1.015,contrast:1.015,grain:10,fade:0,blackLift:.008,shoulder:.2,halation:.52,matrix:[1.015,.002,-.017,-.004,1.004,.002,-.002,.008,1.018],shadowTint:[-.006,.002,.018],highlightTint:[.014,-.002,-.008]},
  {id:'cinestill-400d',name:'CineStill 400D',iso:400,kind:'Color negative',warm:1,tint:0,saturation:1.01,contrast:.99,grain:5,fade:0,blackLift:.01,shoulder:.23,halation:.12,matrix:[1.01,.001,-.011,-.002,1.004,-.002,-.001,-.002,1.004],shadowTint:[0,.001,.003],highlightTint:[.006,.003,-.002]},
  {id:'hp5-400',name:'Ilford HP5 Plus 400',iso:400,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.035,grain:9,fade:0,blackLift:.007,shoulder:.19,bwMix:[.24,.69,.07]},
  {id:'delta-100',name:'Ilford Delta 100',iso:100,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.055,grain:2,fade:0,blackLift:.002,shoulder:.1,bwMix:[.22,.71,.07]},
  {id:'delta-3200',name:'Ilford Delta 3200',iso:3200,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.07,grain:17,fade:0,blackLift:.006,shoulder:.11,bwMix:[.24,.68,.08]},
  {id:'vision3-500t',name:'Kodak Vision3 500T',iso:500,kind:'Color negative',warm:-1,tint:0,saturation:.94,contrast:.93,grain:4,fade:0,blackLift:.012,shoulder:.3,matrix:[1.004,0,-.004,-.003,1.005,-.002,-.004,.005,1.012],shadowTint:[-.004,.002,.01],highlightTint:[.007,.004,-.002]}
];
export const films = filmDefaults.map(film => {
  const look = filmLooks[film.id] || {};
  return {...film,...look,bw:look.isBW??film.bw,bwMix:look.bwWeights||film.bwMix,halation:film.halation??(Number(look.halationBase||0)/100)};
});
export const shutters = ['1/4000','1/2000','1/1000','1/500','1/250','1/125','1/60','1/30','1/15','1/8','1/4','1/2','1s','2s','B'];
export const apertures = ['f/1.4','f/2','f/2.8','f/4','f/5.6','f/8','f/11','f/16','f/22'];
export const byId = (list,id) => list.find(item => item.id === id) || list[0];
export const lensesFor = body => lenses.filter(lens => lens.mount === body.mount);
