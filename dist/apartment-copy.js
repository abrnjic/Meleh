const hrBeds=(count,extra=false)=>{
 const last=count%10,teen=count%100>=11&&count%100<=14;
 const word=!teen&&last===1?(extra?'dodatni ležaj':'osnovni ležaj'):!teen&&last>=2&&last<=4?(extra?'dodatna ležaja':'osnovna ležaja'):(extra?'dodatnih ležajeva':'osnovnih ležajeva');
 return `${count} ${word}`;
};
export function bedCapacity(apartment,language='hr'){
 const [base,extra]=String(apartment.guests).split('+').map(Number);
 const parts={
  hr:()=>`Kapacitet: ${hrBeds(base)}${extra?' + '+hrBeds(extra,true):''}.`,
  en:()=>`Capacity: ${base} standard ${base===1?'bed':'beds'}${extra?' + '+extra+' extra '+(extra===1?'bed':'beds'):''}.`,
  de:()=>`Kapazität: ${base} ${base===1?'regulärer Schlafplatz':'reguläre Schlafplätze'}${extra?' + '+extra+' '+(extra===1?'Zusatzbett':'Zusatzbetten'):''}.`,
  cs:()=>`Kapacita: ${base} ${base===1?'základní lůžko':base>=2&&base<=4?'základní lůžka':'základních lůžek'}${extra?' + '+extra+' '+(extra===1?'přistýlka':extra>=2&&extra<=4?'přistýlky':'přistýlek'):''}.`
 };
 return (parts[language]||parts.hr)();
}
