export const bodies = [
  {id:'nikon-fm2',name:'Nikon FM2',brand:'Nikon',mount:'Nikon F',lens:'nikkor-50-14',sound:'fm2'},
  {id:'nikon-f2',name:'Nikon F2',brand:'Nikon',mount:'Nikon F',lens:'nikkor-50-14',sound:'f2'},
  {id:'canon-ae1',name:'Canon AE-1',brand:'Canon',mount:'Canon FD',lens:'canon-50-14',sound:'ae1'},
  {id:'leica-m6',name:'Leica M6',brand:'Leica',mount:'Leica M',lens:'summicron-50',sound:'m6'},
  {id:'contax-t2',name:'Contax T2',brand:'Contax',mount:'Contax T',lens:'planar-t2',sound:'t2'},
  {id:'rollei-35s',name:'Rollei 35 S',brand:'Rollei',mount:'Fixed',lens:'sonnar-40',sound:'rollei'},
  {id:'hasselblad-500cm',name:'Hasselblad 500C/M',brand:'Hasselblad',mount:'Hasselblad V',lens:'planar-80',sound:'hasselblad'},
  {id:'pentax-k1000',name:'Pentax K1000',brand:'Pentax',mount:'Pentax K',lens:'smc-50',sound:'slr'},
  {id:'olympus-om1',name:'Olympus OM-1',brand:'Olympus',mount:'Olympus OM',lens:'zuiko-50',sound:'slr'},
  {id:'minolta-srt101',name:'Minolta SRT-101',brand:'Minolta',mount:'Minolta SR',lens:'rokkor-58',sound:'slr'},
  {id:'fuji-tx1',name:'Fujifilm TX-1',brand:'Fujifilm',mount:'Fuji TX',lens:'fuji-45',sound:'rangefinder'},
  {id:'olympus-penf',name:'Olympus Pen F · Half Frame',brand:'Olympus',mount:'Olympus Pen F',lens:'zuiko-38',sound:'half',halfFrame:true}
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
export const films = [
  {id:'portra-400',name:'Kodak Portra 400',iso:400,kind:'Color negative',warm:5,tint:2,saturation:.88,contrast:.92,grain:10,fade:5},
  {id:'portra-160',name:'Kodak Portra 160',iso:160,kind:'Color negative',warm:3,tint:1,saturation:.84,contrast:.9,grain:6,fade:5},
  {id:'portra-800',name:'Kodak Portra 800',iso:800,kind:'Color negative',warm:5,tint:2,saturation:.91,contrast:.97,grain:16,fade:2},
  {id:'gold-200',name:'Kodak Gold 200',iso:200,kind:'Color negative',warm:12,tint:-2,saturation:1.08,contrast:1.06,grain:11,fade:1},
  {id:'colorplus-200',name:'Kodak ColorPlus 200',iso:200,kind:'Color negative',warm:8,tint:-1,saturation:1.02,contrast:1.03,grain:12,fade:2},
  {id:'ultramax-400',name:'Kodak UltraMax 400',iso:400,kind:'Color negative',warm:7,tint:-2,saturation:1.12,contrast:1.08,grain:16,fade:0},
  {id:'ektar-100',name:'Kodak Ektar 100',iso:100,kind:'Color negative',warm:2,tint:0,saturation:1.17,contrast:1.09,grain:5,fade:0},
  {id:'ektachrome-100',name:'Kodak Ektachrome E100',iso:100,kind:'Color reversal',warm:1,tint:1,saturation:1.03,contrast:1.12,grain:4,fade:0},
  {id:'tri-x-400',name:'Kodak Tri-X 400',iso:400,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.12,grain:20,fade:0},
  {id:'pro400h',name:'Fujifilm Pro 400H',iso:400,kind:'Color negative',warm:-1,tint:8,saturation:.82,contrast:.9,grain:10,fade:7},
  {id:'superia-400',name:'Fujifilm Superia 400',iso:400,kind:'Color negative',warm:-2,tint:3,saturation:1.04,contrast:1.04,grain:14,fade:1},
  {id:'fujicolor-200',name:'Fujifilm Fujicolor 200',iso:200,kind:'Color negative',warm:-1,tint:2,saturation:.98,contrast:1,grain:8,fade:2},
  {id:'velvia-50',name:'Fujifilm Velvia 50',iso:50,kind:'Color reversal',warm:1,tint:0,saturation:1.3,contrast:1.18,grain:3,fade:0},
  {id:'provia-100f',name:'Fujifilm Provia 100F',iso:100,kind:'Color reversal',warm:-1,tint:1,saturation:1.02,contrast:1.08,grain:4,fade:0},
  {id:'cinestill-800t',name:'CineStill 800T',iso:800,kind:'Color negative',warm:-8,tint:-5,saturation:1.06,contrast:1.06,grain:18,fade:1},
  {id:'cinestill-400d',name:'CineStill 400D',iso:400,kind:'Color negative',warm:4,tint:1,saturation:1.02,contrast:1.02,grain:11,fade:1},
  {id:'hp5-400',name:'Ilford HP5 Plus 400',iso:400,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.06,grain:17,fade:3},
  {id:'delta-100',name:'Ilford Delta 100',iso:100,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.1,grain:7,fade:0},
  {id:'delta-3200',name:'Ilford Delta 3200',iso:3200,kind:'Black & white',bw:true,warm:0,tint:0,saturation:0,contrast:1.16,grain:26,fade:0},
  {id:'vision3-500t',name:'Kodak Vision3 500T',iso:500,kind:'Color negative',warm:-5,tint:-3,saturation:.91,contrast:.97,grain:12,fade:3}
];
export const shutters = ['1/4000','1/2000','1/1000','1/500','1/250','1/125','1/60','1/30','1/15','1/8','1/4','1/2','1s','2s','B'];
export const apertures = ['f/1.4','f/2','f/2.8','f/4','f/5.6','f/8','f/11','f/16','f/22'];
export const byId = (list,id) => list.find(item => item.id === id) || list[0];
export const lensesFor = body => lenses.filter(lens => lens.mount === body.mount);
