// The people, drawn from a few shared shapes. Light comes from the upper left. The first six are as the owner approved them: don't change them.
const FACE='M69 80C68 48 132 48 131 80C131 99 127 113 117 124C108 134 92 134 83 124C73 113 69 99 69 80Z';
const shoulders=(c,s,y=152)=>`<path d="M24 202C26 172 52 ${y+10} 84 ${y-4}L116 ${y-4}C148 ${y+10} 174 172 176 202Z" fill="${c}"/><path d="M116 ${y-4}C148 ${y+10} 174 172 176 202L122 202C128 184 126 166 116 ${y-4}Z" fill="${s}"/>`;
const neck=(c,s)=>`<path d="M85 112L85 146C85 160 115 160 115 146L115 112Z" fill="${c}"/><path d="M85 124C92 136 108 136 115 124L115 146C115 156 104 158 99 155C101 146 92 138 85 136Z" fill="${s}"/>`;
const ears=(c,s)=>`<path d="M70 80C62 76 62 92 66 97C68 100 71 100 72 97Z" fill="${c}"/><path d="M130 80C138 76 138 92 134 97C132 100 129 100 128 97Z" fill="${s}"/>`;
const face=(id,c,s)=>`<clipPath id="f${id}"><path d="${FACE}"/></clipPath><path d="${FACE}" fill="${c}"/><g clip-path="url(#f${id})"><path d="M103 44C108 62 102 74 105 84C107 92 110 96 104 101C106 108 110 112 107 119C105 126 102 130 100 136L140 136L140 44Z" fill="${s}"/></g>`;
const eye=(x,c)=>`<ellipse cx="${x}" cy="88.5" rx="3.1" ry="3.3" fill="${c}"/><path d="M${x-6.2} 87.5C${x-3} 83.6 ${x+3} 83.6 ${x+6.2} 87.5" stroke="${c}" stroke-width="2.1" fill="none" stroke-linecap="round"/><circle cx="${x-1}" cy="87.4" r=".9" fill="#fff" opacity=".85"/>`;
const brow=(c,w=3.2,dy=0)=>`<path d="M79 ${79+dy}C83 ${75.4+dy} 89 ${75.2+dy} 93.5 ${77.4+dy}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="M121 ${79+dy}C117 ${75.4+dy} 111 ${75.2+dy} 106.5 ${77.4+dy}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const nose=(s)=>`<path d="M95.5 101.5C97.5 104.4 102.5 104.4 104.5 101.5" stroke="${s}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
const smile=(c,w=2.6)=>`<path d="M91 112.5C96 117.2 104 117.2 109 112.5" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const lips=(c,d)=>`<path d="M91 112.5C94.5 110.4 97.6 109.8 100 111C102.4 109.8 105.5 110.4 109 112.5C105 118.8 95 118.8 91 112.5Z" fill="${c}"/><path d="M91 112.5C96 114.2 104 114.2 109 112.5" stroke="${d}" stroke-width="1.3" fill="none"/>`;
const eyes=c=>eye(86,c)+eye(114,c);
export const people={};
// 1. the grandfather: silver beard, glasses, cardigan
people.p1={bg:['#3d5a50','#22362f'],svg:`
${shoulders('#39465c','#28334a')}<path d="M84 148L100 184L116 148L108 152L92 152Z" fill="#efe8db"/><path d="M84 148L100 186L90 202L60 202L72 156Z" fill="#45546e"/><path d="M116 148L100 186L110 202L140 202L128 156Z" fill="#2f3c55"/>
${neck('#d3a17c','#a87455')}${ears('#d3a17c','#b17d5d')}
<path d="M68 90C60 78 62 56 74 52L72 90Z" fill="#cfcfca"/><path d="M132 90C140 78 138 56 126 52L128 90Z" fill="#a9a9a6"/>
${face(1,'#dcab86','#bd8865')}<path d="M69 84C66 38 134 38 131 84Z" fill="#dcab86"/><path d="M104 50C124 50 133 64 131 84L105 84C102 74 108 62 104 50Z" fill="#bd8865"/><path d="M80 62C84 55 91 52 97 52" stroke="#eec6a6" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M70 90C71 100 76 103 84 103C90 102 94 105.5 100 105.5C106 105.5 110 102 116 103C124 103 129 100 130 90C133 108 128 130 117 139C108 146 92 146 83 139C72 130 67 108 70 90Z" fill="#e4e3de"/><path d="M104 105.3C108 104.6 111 102.6 116 103C124 103 129 100 130 90C133 108 128 130 117 139C112 143 106 144.5 101 144.4C108 134 106 118 104 105.3Z" fill="#bdbcb8"/>
<path d="M92 112.6C96.5 116.6 103.5 116.6 108 112.6C104 120.4 96 120.4 92 112.6Z" fill="#9c5a4b"/>
<path d="M100 105C94 102.5 86 105 82.5 111C90 112.4 96 111.5 100 109C104 111.5 110 112.4 117.5 111C114 105 106 102.5 100 105Z" fill="#f4f3ef"/>
${brow('#d5d4cf',4.2,-1)}${eyes('#33261f')}
<g fill="none" stroke="#2a2422" stroke-width="2.4"><rect x="74.5" y="80.5" width="22" height="17" rx="7.5"/><rect x="103.5" y="80.5" width="22" height="17" rx="7.5"/><path d="M96.5 87C98.5 85.4 101.5 85.4 103.5 87M74.5 86L67.5 84.5M125.5 86L132.5 84.5"/></g>
<path d="M92 101.4C97 105.2 103 105.2 108 101.4C106 97 104.5 96 103.4 91L97.5 91C96.4 96 94 97.6 92 101.4Z" fill="#c9946f"/>`};
// 2. long wavy hair, hoops
people.p2={bg:['#7c4a3a','#4a2920'],svg:`
<path d="M100 36C62 34 54 66 56 92C57 112 44 122 44 142C44 164 58 176 74 174L126 174C146 176 158 162 156 142C155 124 143 112 144 92C146 62 138 36 100 36Z" fill="#2a1a17"/>
<path d="M120 42C140 52 146 72 144 92C143 112 155 124 156 142C158 162 146 176 126 174L120 174Z" fill="#1b100e"/>
${shoulders('#e9dfd0','#cbbda8',156)}${neck('#e0ae8a','#b37e5e')}<path d="M80 150C86 170 114 170 120 150L128 154C122 182 78 182 72 154Z" fill="#f6efe3"/>
${face(2,'#e8b996','#cd9672')}
<path d="M101 46C86 48 74 62 71 84C67 96 66 104 67 112C58 100 60 74 66 62C74 46 90 40 101 42C114 40 128 46 135 62C141 74 142 100 133 112C134 104 133 96 129 84C126 64 114 50 101 46Z" fill="#3a2520"/><path d="M101 46C114 50 126 64 129 84C133 96 134 104 133 112C142 100 141 74 135 62C128 46 114 40 101 42Z" fill="#23140f"/>
<path d="M62 70C66 54 80 44 94 43" stroke="#6a463a" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/><path d="M52 138C50 150 56 160 62 164M60 118C54 130 62 142 64 152" stroke="#4d322a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
${brow('#33211b',3,0)}${eyes('#2a1813')}${nose('#b67d5c')}${lips('#b4483f','#8c332d')}
<circle cx="67" cy="110" r="5.4" fill="none" stroke="#e2b766" stroke-width="2"/><circle cx="133" cy="110" r="5.4" fill="none" stroke="#b98c42" stroke-width="2"/>`};
// 3. headscarf
people.p3={bg:['#b98a5a','#7d5732'],svg:`
${shoulders('#2d4b63','#1f374b',158)}
<path d="M100 38C66 36 56 62 57 88C58 112 60 128 50 150C66 170 92 176 104 176C124 174 142 164 152 150C140 130 142 112 143 88C144 62 134 40 100 38Z" fill="#e6dccb"/>
<path d="M112 39C134 44 144 64 143 88C142 112 140 130 152 150C142 164 124 174 104 176C122 160 134 130 132 92C131 66 124 48 112 39Z" fill="#c6b8a1"/>
${face(3,'#d9a47c','#b98059')}
<path d="M100 46C80 46 71 62 69 82C68 104 76 120 86 130C70 122 62 104 62 84C62 58 78 42 100 42C122 42 138 58 138 84C138 104 130 122 114 130C124 120 132 104 131 82C129 62 120 46 100 46Z" fill="#f3ebdd"/><path d="M100 42C122 42 138 58 138 84C138 104 130 122 114 130C124 120 132 104 131 82C129 62 120 46 100 46Z" fill="#d6c9b3"/>
<path d="M84 127C92 138 110 138 118 126C128 140 120 156 96 158C76 158 66 148 60 140C70 140 80 136 84 127Z" fill="#efe6d7"/><path d="M118 126C128 140 120 156 96 158C108 150 114 140 112 131Z" fill="#cdbfa8"/><path d="M64 142C80 150 100 148 114 136M58 150C78 162 104 160 122 146" stroke="#c9bca5" stroke-width="2" fill="none" stroke-linecap="round"/>
${brow('#3a251b',3,0)}${eyes('#2b1a12')}${nose('#a56f4b')}${lips('#a8574a','#833f35')}`};
// 4. short hair, short beard, roll neck
people.p4={bg:['#46557a','#283250'],svg:`
${shoulders('#1f5a48','#154234',154)}${neck('#8a5a3e','#64402b')}<path d="M80 134C88 142 112 142 120 134L122 156C112 166 88 166 78 156Z" fill="#26684f"/><path d="M104 140C110 140 116 138 120 134L122 156C116 162 108 163 102 163C108 156 108 148 104 140Z" fill="#184b3a"/><path d="M79 145C90 152 110 152 121 145" stroke="#154234" stroke-width="1.6" fill="none"/>
${ears('#8a5a3e','#6d452e')}
${face(4,'#9a6746','#774c32')}
<path d="M69 86C64 62 74 44 100 43C126 44 136 62 131 86C130 76 128 70 124 65C112 69 88 69 76 65C72 70 70 76 69 86Z" fill="#1c1513"/><path d="M104 43C126 45 136 62 131 86C130 76 128 70 124 65C118 67 112 68 106 68.3Z" fill="#100b0a"/>
<path d="M69.5 88C71 104 78 107 86 106C92 103.8 108 103.8 114 106C122 107 129 104 130.5 88C132 106 127 120 117 127.5C108 134.5 92 134.5 83 127.5C73 120 68 106 69.5 88Z" fill="#241916"/><path d="M106 104.4C109 104.6 112 105.2 114 106C122 107 129 104 130.5 88C132 106 127 120 117 127.5C112 131 107 132.6 102 132.8C108 124 108 114 106 104.4Z" fill="#150e0c"/>
<path d="M90 110.5C95 108.6 105 108.6 110 110.5C107 118 93 118 90 110.5Z" fill="#8f4f41"/><path d="M91 111C96 113 104 113 109 111" stroke="#5f2f27" stroke-width="1.3" fill="none"/>
${brow('#1c1311',3.8,0)}${eyes('#150d0b')}<path d="M95 100.5C97.5 103.4 102.5 103.4 105 100.5" stroke="#5c3825" stroke-width="2.3" fill="none" stroke-linecap="round"/>`};
// 5. silver bob, pearls
people.p5={bg:['#8a5b70','#563546'],svg:`
<path d="M100 38C66 36 55 60 57 90C58 108 58 120 64 130C72 138 84 134 88 126L112 126C116 134 130 138 136 130C142 120 142 108 143 90C145 60 134 38 100 38Z" fill="#b9bbc0"/><path d="M116 41C138 50 144 68 143 90C142 108 142 120 136 130C130 138 116 134 112 126Z" fill="#8f9299"/>
${shoulders('#5b2f47','#432136',154)}${neck('#e6b799','#bb8768')}<path d="M82 148L100 176L118 148L126 153L100 192L74 153Z" fill="#6e3a57"/>
${face(5,'#f0c6a8','#d8a481')}
<path d="M69 92C64 64 78 46 104 46C124 47 136 62 131 92C130 78 124 68 112 62C104 72 84 74 74 76C71 80 70 86 69 92Z" fill="#d9dbdf"/><path d="M112 62C124 68 130 78 131 92C136 62 124 47 104 46C110 50 113 56 112 62Z" fill="#a3a6ad"/>
<path d="M66 62C74 48 90 42 104 43" stroke="#f1f2f4" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M69 88C62 94 62 118 68 128C60 124 58 104 60 90Z" fill="#cfd1d6"/><path d="M131 88C138 94 138 118 132 128C140 124 142 104 140 90Z" fill="#9a9da4"/>
${brow('#8b837e',2.8,0)}${eyes('#35404a')}${nose('#c08a69')}${lips('#a8364a','#7f2436')}
<path d="M77 97C80 99 84 99.6 87 99M123 97C120 99 116 99.6 113 99" stroke="#cf9a79" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<circle cx="70" cy="111" r="3.5" fill="#f7f3ea"/><circle cx="130" cy="111" r="3.5" fill="#dcd6ca"/>
<g fill="#f7f3ea">${[[86,147],[90,151.5],[95,154.5],[100,155.6],[105,154.5],[110,151.5],[114,147]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>`};
// 6. curls and headphones
const curls=[[70,64,15],[82,50,16],[100,44,17],[118,50,16],[130,64,15],[64,80,12],[136,80,12],[90,58,13],[110,58,13]];
people.p6={bg:['#2e6a6a','#184243'],svg:`
<g fill="#5a3722">${curls.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
${shoulders('#d09a35','#a97722',154)}${neck('#d9a27a','#ab7553')}<path d="M70 152C80 172 120 172 130 152L138 160C126 190 74 190 62 160Z" fill="#dfac4b"/><path d="M92 176L91 196M108 176L109 196" stroke="#f6ecd6" stroke-width="2.4" stroke-linecap="round"/>
${ears('#dba67e','#bf865f')}${face(6,'#e5b28b','#c68d66')}
<g fill="#6b432b"><circle cx="76" cy="66" r="10"/><circle cx="88" cy="59" r="10.5"/><circle cx="101" cy="57" r="10"/></g><g fill="#4a2c1b"><circle cx="113" cy="60" r="10"/><circle cx="125" cy="67" r="9.5"/><circle cx="130" cy="58" r="10"/><circle cx="137" cy="72" r="9"/></g>
<g fill="none" stroke="#8a5b3c" stroke-width="2.2" stroke-linecap="round"><path d="M70 62C72 55 79 52 84 55M86 48C90 41 99 40 103 45M62 78C60 72 63 67 68 67"/></g>
${brow('#4a2c1b',3,0)}${eyes('#2c1a10')}${nose('#ae7652')}${smile('#9c4f3f',2.8)}
<path d="M64 92C58 20 142 20 136 92" stroke="#1d1d21" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M68 62C74 40 88 33 100 33" stroke="#55555e" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="57" y="80" width="14" height="27" rx="7" fill="#2f2f36"/><rect x="129" y="80" width="14" height="27" rx="7" fill="#17171b"/>`};

// 7. someone young: two puffs of hair, a yellow top
people.p7={bg:['#7d6a9c','#4a3c66'],svg:`
<g fill="#1d1412"><circle cx="58" cy="56" r="25"/><circle cx="44" cy="68" r="14"/><circle cx="66" cy="38" r="15"/></g><g fill="#120b0a"><circle cx="142" cy="56" r="25"/><circle cx="156" cy="68" r="14"/><circle cx="134" cy="38" r="15"/></g>
<path d="M42 50C46 40 54 34 62 34M128 32C136 30 144 32 150 38" stroke="#4b342d" stroke-width="2.8" fill="none" stroke-linecap="round"/>
${shoulders('#f0c24f','#c69529',156)}${neck('#7f4f35','#5b3623')}<path d="M80 150C88 164 112 164 120 150L127 154C118 176 82 176 73 154Z" fill="#fbe3a0"/>
${ears('#80502f','#633b25')}${face(7,'#92603f','#704429')}
<path d="M68 88C62 60 76 43 100 43C124 43 138 60 132 88C131 74 126 64 117 59C106 66 94 66 83 59C74 64 69 74 68 88Z" fill="#241916"/><path d="M102 43C124 44 138 60 132 88C131 74 126 64 117 59C112 62 107 64 102 64.4Z" fill="#150e0c"/>
<circle cx="76" cy="56" r="5" fill="#e9776a"/><circle cx="124" cy="56" r="5" fill="#c4564b"/>
${brow('#1c1311',2.8,-1)}${eyes('#170f0d')}${nose('#55311f')}${smile('#5b2a22',2.8)}<path d="M94.5 117.6C98 119.4 102 119.4 105.5 117.6" stroke="#a8704f" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="71" cy="103" r="2.6" fill="#f0c24f"/><circle cx="129" cy="103" r="2.6" fill="#c69529"/>`};
// 8. flat cap and a moustache
people.p8={bg:['#77404c','#4a242d'],svg:`
${shoulders('#6b4a34','#4a3122',152)}<path d="M80 150L100 178L120 150L112 148L88 148Z" fill="#dfe6ea"/><path d="M80 148L100 180L88 202L66 202L70 158Z" fill="#7d583f"/><path d="M120 148L100 180L112 202L134 202L130 158Z" fill="#573b29"/><path d="M96 168L104 168L107 202L93 202Z" fill="#8a2f34"/>
${neck('#c08d68','#956546')}${ears('#c48f69','#a06f4e')}
<path d="M68 92C63 78 66 66 70 62L74 92Z" fill="#4b4441"/><path d="M132 92C137 78 134 66 130 62L126 92Z" fill="#332e2c"/>
${face(8,'#cf9b74','#ab7753')}
<path d="M88 124C94 127 106 127 112 124C116 130 108 134.4 100 134.4C92 134.4 84 130 88 124Z" fill="#b98560" opacity=".55"/>
<path d="M58 72C52 46 76 30 104 30C134 30 148 48 142 72C124 62 78 62 58 72Z" fill="#8c8674"/><path d="M106 30C134 31 148 48 142 72C132 66.4 120 64.4 108 64.2C114 52 112 40 106 30Z" fill="#676253"/>
<path d="M54 74C62 60 84 56 100 56C118 56 138 60 146 74C130 68 116 67 100 67C84 67 68 68 54 74Z" fill="#a39c88"/><path d="M104 56C120 56.4 138 60 146 74C131 68.4 118 67 103 67Z" fill="#7b7564"/><path d="M68 48C76 40 88 36 98 36" stroke="#b5ae9b" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="103" cy="30" r="3.4" fill="#676253"/>
${brow('#3b3431',4,1)}${eyes('#2b1d14')}
<path d="M92 101.4C97 105.2 103 105.2 108 101.4C106 97 104.5 96 103.4 91L97.5 91C96.4 96 94 97.6 92 101.4Z" fill="#b9845e"/>
<path d="M92 116.6C96.5 120.2 103.5 120.2 108 116.6" stroke="#8a4c3d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M100 105.6C93 103 83 106 76 116C86 117.4 94 116 100 112.4C106 116 114 117.4 124 116C117 106 107 103 100 105.6Z" fill="#4b4441"/><path d="M100 105.6C107 103 117 106 124 116C114 117.4 106 116 100 112.4Z" fill="#332e2c"/>`};
