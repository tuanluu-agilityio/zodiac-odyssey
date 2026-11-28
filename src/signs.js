const rows = [
['Aries','Bạch Dương','♈','Mar 21 – Apr 19','Fire','Cardinal','Mars','#e18b73','The Golden Ram','A winged ram carried Phrixus away from danger. Its golden fleece later became the prize sought by Jason and the Argonauts.','Hamal,34,38;Sheratan,51,49;Mesarthim,60,65;Botein,78,71'],
['Taurus','Kim Ngưu','♉','Apr 20 – May 20','Earth','Fixed','Venus','#91c298','The Celestial Bull','One Greek tradition saw the bull as Zeus in the form he used to carry Europa across the sea.','Elnath,17,16;Ain,41,46;Aldebaran,58,60;Tianguan,79,21;Hyadum I,66,75'],
['Gemini','Song Tử','♊','May 21 – Jun 20','Air','Mutable','Mercury','#b6a0e8','The Eternal Twins','Castor and Pollux were inseparable. In one retelling, Pollux shared his immortality with his brother.','Castor,25,20;Mebsuta,35,44;Tejat,33,73;Pollux,71,21;Wasat,60,47;Alhena,67,77'],
['Cancer','Cự Giải','♋','Jun 21 – Jul 22','Water','Cardinal','Moon','#a8c4e4','The Moonlit Crab','A crab emerged during Heracles’ struggle with the Hydra. Hera placed it among the stars after the fight.','Acubens,74,73;Asellus Australis,51,49;Asellus Borealis,47,38;Iota Cancri,37,15;Altarf,24,77'],
['Leo','Sư Tử','♌','Jul 23 – Aug 22','Fire','Fixed','Sun','#f2bd6c','The Nemean Lion','The lion’s hide resisted weapons. Heracles overcame it in his first labor and wore the hide as armor.','Denebola,12,60;Zosma,32,40;Algieba,64,37;Adhafera,71,24;Rasalas,82,26;Regulus,66,69'],
['Virgo','Xử Nữ','♍','Aug 23 – Sep 22','Earth','Mutable','Mercury','#b6c997','The Maiden of the Harvest','Aratus called the Maiden Justice, who lived among humans before withdrawing to the sky. Her brightest star, Spica, evokes an ear of grain.','Vindemiatrix,24,25;Porrima,43,49;Spica,60,76;Zavijava,73,32;Zaniah,63,45'],
['Libra','Thiên Bình','♎','Sep 23 – Oct 22','Air','Cardinal','Venus','#e5aba1','The Scales','The scales became associated with justice. The names of Libra’s two best-known stars preserve an older image of the Scorpion’s claws.','Zubeneschamali,45,18;Zubenelgenubi,22,51;Brachium,55,78;Upsilon Librae,73,53'],
['Scorpio','Bọ Cạp','♏','Oct 23 – Nov 21','Water','Fixed','Mars','#bc92e5','The Scorpion and Orion','In one Greek tale a scorpion defeated Orion. Their separation in the sky became part of how observers told the story.','Dschubba,23,22;Antares,43,32;Alniyat,46,46;Larawag,49,65;Sargas,62,80;Shaula,81,67;Lesath,76,61'],
['Sagittarius','Nhân Mã','♐','Nov 22 – Dec 21','Fire','Mutable','Jupiter','#ebb17b','The Celestial Archer','Hyginus records a tradition identifying the archer with Crotus, a companion of the Muses and a skilled hunter.','Alnasl,18,54;Kaus Media,40,52;Kaus Borealis,48,25;Nunki,73,43;Ascella,77,66;Kaus Australis,43,72'],
['Capricorn','Ma Kết','♑','Dec 22 – Jan 19','Earth','Cardinal','Saturn','#b6bdcb','The Sea-Goat','Greek retellings connect the sea-goat with Pan, whose leap into water gave the lower half of his body a fish’s form.','Algedi,17,29;Dabih,27,39;Omega Capricorni,43,76;Nashira,69,53;Deneb Algedi,81,32'],
['Aquarius','Bảo Bình','♒','Jan 20 – Feb 18','Air','Fixed','Saturn','#86c4f0','The Water Bearer','One Greek tradition identifies the water bearer with Ganymede, who poured nectar for the gods on Olympus.','Sadalsuud,19,49;Sadalmelik,40,35;Sadachbia,59,28;Zeta Aquarii,70,21;Skat,75,74'],
['Pisces','Song Ngư','♓','Feb 19 – Mar 20','Water','Mutable','Jupiter','#86cfdb','The Two Fish','A widespread version of the myth links the fish to Aphrodite and Eros escaping Typhon. A cord connects the fish in many star charts.','Circlet,16,26;Iota Piscium,27,36;Omega Piscium,39,30;Alrescha,67,71;Omicron Piscium,72,44;Eta Piscium,79,17']
];
export const signs = rows.map(([name,vi,symbol,dates,element,modality,ruler,color,title,story,chart]) => ({
  id:name.toLowerCase(),name,vi,symbol,dates,element,modality,ruler,color,title,story,
  stars:chart.split(';').map(point => {
    const [label,x,y] = point.split(',');
    return {label,x:Number(x),y:Number(y)};
  })
}));
export const elements = ['All','Fire','Earth','Air','Water'];
export const findSign = hash => signs.find(sign => hash === '#sign/' + sign.id);
export function neighbor(sign, offset) {
  return signs[(signs.indexOf(sign) + offset + signs.length) % signs.length];
}
