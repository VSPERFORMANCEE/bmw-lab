// VSP catalogue studies. Lengths and wheel centres from race-series.
// Rows: key, plate, front design, grille width %, headlight, taillight,
// rear glass foot & header and front header & foot (% half length),
// rear/front belt (% height), wheel design, equipment, optional versions.
// Glass and lamp proportions are estimates, not factory dimensions.
const rows=`
vsp-2090 PATH nissan 41 box pillar 97 85 15 49 69 63 5 rugged fl v6
vsp-2101 C5 pixel 58 split band 92 61 10 54 72 64 6 black awd fl
vsp-2105 S5 diamond 54 blade hook 76 41 13 52 71 61 7 sweep turbo gt
insignia-b INSIGNIA wing 46 blade hook 88 47 10 45 71 62 4 sweep 165 gs
vsp-2365 DUSTER slots 44 box block 96 81 19 54 68 61 5 rugged 16 20
vsp-2368 FLUENCE wing 37 swept curve 75 43 14 53 69 59 1 plain 110 20
vsp-2483 KAROQ skoda 43 split claw 94 75 14 52 69 61 4 arches tdi tsi
vsp-2660 RAV4 bars 39 swept block 95 76 18 55 68 61 5 spare 150 dcat
vsp-2667 SUPRA supra 39 claw curve 84 44 00 40 74 61 4 race 258 gr
vsp-2699 ATLAS vw 49 box hook 96 83 14 50 71 64 5 rugged v6 280
vsp-3046 C70 volvo 38 swept pillar 70 35 09 44 69 60 7 open d5 t5
vsp-447 SPUR bentley 38 twin block 73 43 09 43 70 63 3 chrome speed
vsp-449 CONTI bentley 37 twin oval 79 48 07 46 72 61 4 chrome speed
vsp-904 ESCALADE caddy 54 stack pillar 98 88 19 50 68 63 7 rugged v8
vsp-906 SRX caddy 42 stack pillar 96 81 12 48 69 60 3 chrome v8
vsp-908 SRX caddy 46 stack pillar 93 71 15 53 70 61 5 chrome 36
vsp-916 CS75 pixel 56 split band 95 73 11 52 70 63 4 black 26
vsp-919 CS95 bars 57 box band 97 82 16 51 70 64 7 chrome fl
vsp-925 UNI-T pixel 54 split claw 92 58 08 52 74 64 6 black 181
vsp-927 UNI-Z pixel 59 blade band 93 65 08 51 72 64 4 black hybrid
vsp-930 ARRIZO diamond 53 slit band 82 45 09 51 71 61 7 sweep 186
vsp-935 TIGGO8 bars 48 cut span 96 76 16 54 69 62 3 chrome 20
vsp-937 8PRO diamond 52 blade band 96 77 14 53 70 63 7 chrome 20
vsp-947 LX slats 60 slit band 93 70 12 54 71 62 4 sweep turbo
vsp-949 RX pixel 55 split band 91 59 09 50 73 65 8 black 249
vsp-951 TXL slats 55 blade span 95 75 11 50 70 64 7 chrome 20
vsp-954 B70 rods 53 claw band 87 49 10 50 72 62 4 sweep 20
vsp-959 458 italy 44 fin ring 85 43 06 52 74 65 0 race speciale
vsp-962 599 italy 42 swept ring 79 40 04 40 73 62 3 tour gto
vsp-964 CALI italy 46 fin ring 72 38 07 44 71 63 0 tour t
vsp-966 F12 italy 47 fin ring 82 43 05 39 74 63 4 tour tdf
vsp-970 LUSSO italy 45 fin twin 92 61 03 39 71 62 4 tour v12
vsp-975 SF90 italy 42 split pair 84 43 09 56 75 65 6 race xx
vsp-1014 FOCUS ford 45 swept pillar 94 70 19 58 69 59 3 rally rs500
vsp-1066 GS8 frame 51 stack pillar 97 83 15 51 70 64 5 rugged 252
vsp-1091 F7 mesh 49 cut curve 94 71 14 54 71 63 4 sweep 20
vsp-1096 F7X mesh 49 cut curve 91 59 12 54 73 64 4 sweep 20
vsp-1099 POER frame 51 box tower 46 39 14 46 68 62 5 bed turbo
vsp-1101 H3 frame 49 box block 96 82 14 49 70 64 4 rugged awd
vsp-1103 H5 bars 58 stack hook 97 83 13 49 69 63 5 rugged diesel
vsp-1106 H7 frame 55 round pillar 96 81 15 51 70 64 8 rugged fl
vsp-1119 CRETA bars 44 box block 95 75 17 56 68 61 1 arches 16
vsp-1124 EQUUS bars 44 swept hook 74 44 09 44 69 62 3 chrome v8
vsp-1126 GENESIS shield 45 cut curve 76 43 08 43 71 63 7 chrome v6
vsp-1128 GENESIS hex 49 swept curve 79 40 07 43 72 62 5 sport fl
vsp-1130 GETZ wing 37 swept block 97 78 22 63 66 57 1 plain 88
vsp-1142 I30N hex 49 blade hook 94 70 15 54 70 60 4 rally perf
vsp-1147 IX35 hex 46 swept curve 93 70 16 58 70 61 1 arches 184
vsp-1149 IX55 wing 41 swept block 95 74 16 56 69 60 3 chrome 250
vsp-1187 QX30 inf 43 claw curve 91 64 13 54 72 63 4 sweep diesel
vsp-1189 QX70 inf 46 swept curve 90 58 05 43 72 63 7 sweep 37
vsp-1193 J6 rods 53 split band 96 81 14 51 71 64 5 rugged awd
vsp-1293 DASHING pixel 55 split blade 92 65 10 53 72 63 6 black turbo
vsp-1297 X70 diamond 50 cut band 95 73 15 54 70 63 4 chrome turbo
vsp-1299 X90 rods 52 blade span 96 78 14 51 70 63 7 chrome 20
vsp-1303 KUNLUN diamond 58 split band 95 74 14 53 71 64 6 black 20
vsp-1328 GALLARDO wedge 31 wedge grid 81 47 12 59 74 66 5 race super
vsp-1334 DEFENDER slots 35 round tower 98 90 17 40 65 58 5 spare 24
vsp-1406 IS spindle 47 claw blade 75 40 08 46 71 61 4 sweep v8
vsp-1408 LX spindle 53 box hook 97 83 13 49 68 63 7 rugged v8
vsp-1966 SLS sls 48 stack blade 72 39 -04 31 73 63 3 tour gt
vsp-2064 L200 triton 39 swept tower 45 36 18 50 67 61 5 bed 178
vsp-2066 L200 triton 46 cut tower 45 38 15 48 68 62 1 bed 181
vsp-2069 EVO jet 34 cut triangle 74 40 14 52 68 60 5 race 295
vsp-2097 XTRAIL nissan 38 box pillar 97 82 19 53 68 61 5 rugged 173
vsp-2099 XTRAIL nissan 43 cut claw 94 73 14 56 70 62 4 arches 177
vsp-2149 CORSA wing 35 swept curve 94 67 19 63 67 58 5 rally nur
vsp-2174 INSIGNIA wing 46 swept hook 77 44 12 50 71 60 4 sport fl
vsp-2196 VECTRA wing 45 box block 75 45 13 47 68 60 7 sport 280
vsp-2377 KOLEOS renault 47 claw span 94 73 12 52 71 63 4 chrome 20
vsp-2493 KODIAQ skoda 46 split claw 96 78 14 52 69 62 6 sport fl
vsp-2589 FORFOUR smart 39 oval square 96 76 20 57 64 56 6 black 90
vsp-2596 FORTWO smart 41 oval square 96 74 19 56 62 55 4 black 90
vsp-2598 S06 pixel 58 split band 92 67 11 52 73 64 4 black turbo
vsp-2603 ACTYON bars 39 swept block 94 73 15 54 69 61 5 plain fl
vsp-2616 REXTON bars 43 box pillar 96 80 17 51 68 61 3 rugged 32
vsp-2618 STAVIC bars 40 swept block 97 82 19 58 65 56 5 chrome 32
vsp-2620 TIVOLI wing 42 blade hook 95 74 18 56 69 61 1 black diesel
vsp-2636 CAMRY bars 43 swept curve 76 43 14 51 69 60 3 chrome v6
vsp-2644 CAMRY slats 61 blade hook 79 43 10 48 71 61 7 chrome v6
vsp-2647 HILUX bars 45 box tower 46 39 16 48 68 62 5 bed 30
vsp-2654 LC300 land 57 blade block 97 84 14 49 69 63 7 rugged v6
vsp-2674 C50 rods 48 blade band 85 46 09 46 71 62 4 sweep 200
vsp-2676 K40 ribs 51 split band 94 74 15 53 71 63 4 black 20
vsp-2944 SCIROCCO vw 47 cut claw 93 65 16 56 73 63 3 sport fl
s60-3 S60 volvo 41 thor hook 76 42 07 43 71 63 4 chrome t5
vsp-3133 V90 volvo 42 thor pillar 95 76 07 43 70 62 7 chrome diesel
vsp-439 BJ40 slots 54 box tower 98 87 18 46 68 62 5 spare
vsp-440 U5 wing 51 blade span 77 44 14 53 69 60 4 plain
vsp-441 X50 ripple 44 cut hook 94 71 16 56 70 62 6 black
vsp-442 X50+ mesh 52 slit band 93 68 13 54 72 64 8 black
vsp-443 X70 ripple 43 cut span 94 72 14 53 70 62 4 arches
vsp-895 CTS caddy 41 stack pillar 73 43 12 45 68 60 3 chrome
vsp-910 CS35 pixel 52 split band 93 67 13 55 72 62 6 black
vsp-911 CS35 bars 51 slit band 95 76 18 57 70 62 4 black
vsp-912 CS55 bars 47 box block 95 77 16 54 69 62 5 arches
vsp-913 CS55+ pixel 54 blade band 94 72 13 53 71 63 8 black
vsp-914 CS75 frame 48 box hook 96 79 15 54 68 62 4 rugged
vsp-915 CS75+ pixel 55 split band 94 72 13 51 71 63 4 black
vsp-918 CS85 bars 55 slit span 91 56 10 51 72 64 6 sweep
vsp-921 EADO mesh 57 blade span 78 44 13 52 70 60 4 sweep
vsp-922 HUNTER frame 50 stack tower 46 39 15 47 67 62 5 bed
vsp-923 UNI-L pixel 56 slit band 86 47 09 51 72 61 8 sweep
vsp-924 UNI-K pixel 50 split band 91 61 09 50 73 64 6 black
vsp-929 X5PLUS ribs 53 claw hook 92 65 11 53 72 63 6 black
vsp-932 TIGGO4 diamond 46 cut hook 94 73 17 56 68 61 5 arches
vsp-933 TIGGO7 diamond 48 blade band 94 74 14 54 70 62 7 chrome
vsp-934 7MAX diamond 52 slit band 94 73 14 53 71 63 6 black
vsp-939 8MAX diamond 54 blade band 96 77 13 52 70 63 8 chrome
vsp-940 TIGGO9 rods 54 slit band 95 75 13 50 71 64 7 chrome
vsp-945 SHINE ribs 58 blade span 81 43 12 51 71 62 6 sweep
vsp-946 MX pixel 56 split blade 94 71 12 52 71 64 4 black
vsp-953 VX slats 58 blade span 97 82 15 50 69 63 7 chrome
vsp-956 T55 diamond 53 claw band 93 71 14 53 72 63 4 black
vsp-957 T77 mesh 51 cut span 94 74 13 53 70 62 4 black
vsp-958 T99 rods 54 claw band 95 76 13 51 71 64 7 chrome
vsp-961 488 italy 42 fin ring 86 43 06 52 74 65 0 race
vsp-968 F8 italy 40 blade twin 86 43 07 53 75 65 4 race
vsp-969 FF italy 44 fin ring 93 61 04 39 70 61 3 tour
vsp-972 PORTO italy 47 claw ring 74 40 06 43 72 63 4 tour
vsp-973 PUROSANGUE italy 49 split pair 91 58 05 41 74 65 8 tour
vsp-974 ROMA pixel 43 slit pair 81 43 03 41 73 63 7 tour
vsp-1016 FOCUS ford 52 cut hook 94 69 18 57 70 60 6 rally
vsp-1017 FOCUS ford 41 swept pillar 94 70 21 59 68 59 5 sport
vsp-1061 EMPOW rods 51 claw blade 84 44 12 51 72 62 8 sport
vsp-1062 GN8 bars 52 cut band 98 87 28 68 62 53 3 chrome
vsp-1063 GS3 ribs 52 cut blade 94 71 15 54 71 64 6 black
vsp-1064 GS4 pixel 56 blade band 94 73 14 53 70 63 4 black
vsp-1065 GS5 slats 54 swept span 95 73 16 54 70 62 4 chrome
vsp-1068 M8 rods 61 claw pillar 98 88 28 66 64 55 7 chrome
vsp-1075 ATLAS ripple 43 cut span 94 72 14 53 70 62 7 chrome
vsp-1076 CITYRAY ribs 51 split band 94 73 16 54 71 65 8 black
vsp-1077 COOLRAY ripple 45 cut hook 94 71 16 56 70 62 6 sport
vsp-1078 EX5 smooth 43 slit band 94 68 14 56 71 62 8 sweep
vsp-1079 MONJARO rods 49 blade band 96 78 13 51 70 63 7 chrome
vsp-1080 OKAVANGO rods 50 box span 97 81 16 55 68 61 7 chrome
vsp-1081 PREFACE rods 46 blade hook 79 45 10 47 70 62 7 sweep
vsp-1089 G90 shield 49 cut hook 74 43 09 43 69 62 3 chrome
vsp-1090 DARGO frame 49 round pillar 96 81 15 51 70 64 5 rugged
vsp-1098 F7X mesh 52 blade band 91 57 08 50 74 65 6 black
vsp-1105 H6 bars 43 swept hook 95 74 16 54 68 61 4 arches
vsp-1111 H9 land 48 round tower 98 86 18 48 68 62 5 spare
vsp-1115 M6 hex 47 cut span 95 76 15 55 69 62 5 arches
vsp-1116 H5 rods 52 split band 81 44 10 47 71 62 7 chrome
vsp-1117 HS5 rods 49 blade span 94 71 13 51 70 63 4 chrome
vsp-1118 ACCENT wing 37 swept curve 75 42 17 55 69 60 1 plain
vsp-1132 STAREX bars 48 swept pillar 98 88 29 69 60 54 5 chrome
vsp-1133 H1 frame 46 box pillar 98 87 27 68 61 54 1 plain
vsp-1167 EX inf 41 swept curve 91 59 06 45 71 63 3 sweep
vsp-1174 M inf 42 swept curve 75 43 07 43 70 63 4 chrome
vsp-1185 Q60 inf 46 claw blade 78 42 06 43 72 63 6 sweep
vsp-1186 Q70 inf 45 cut curve 76 42 06 43 71 63 7 chrome
vsp-1191 T6 bars 44 swept tower 46 39 16 47 68 61 5 bed
vsp-1192 T9 frame 56 split tower 47 41 16 48 68 62 4 bed
vsp-1198 J8 rods 54 blade band 95 76 13 50 71 64 7 chrome
vsp-1295 T1 frame 56 box block 97 83 16 49 69 63 5 rugged
vsp-1296 T2 frame 55 box tower 98 87 18 48 68 62 5 spare
vsp-1301 E5 honey 49 cut curve 76 44 13 52 70 61 4 plain
vsp-1302 X3PRO mesh 48 swept span 94 70 16 55 69 62 5 black
vsp-1305 CEED tiger 45 swept hook 94 70 16 57 69 60 4 plain
vsp-1306 CEEDGT tiger 39 swept curve 94 69 17 60 68 59 6 sport
vsp-1307 MOHAVE tiger 52 box block 97 82 15 50 69 63 5 rugged
vsp-1308 OPTIMA tiger 48 swept hook 79 43 10 48 71 61 4 sport
vsp-1309 SORENTO tiger 44 box block 95 77 16 55 69 61 5 arches
vsp-1310 SORENTO tiger 46 swept hook 95 76 15 54 70 62 7 chrome
vsp-1311 SOUL tiger 36 box pillar 96 81 20 57 68 59 6 black
vsp-1405 GS spindle 47 claw blade 75 41 09 45 70 62 7 chrome
vsp-1410 LX spindle 57 blade band 97 83 13 49 68 63 7 rugged
vsp-1411 NX spindle 47 claw hook 92 67 12 53 72 64 4 sweep
vsp-1412 RC spindle 51 claw blade 77 38 07 44 73 63 6 sport
vsp-1413 RX spindle 52 claw blade 92 67 11 52 73 65 7 black
vsp-1414 S6PRO slats 56 blade band 78 44 13 52 70 61 4 sweep
vsp-1415 X6PRO bars 49 blade span 95 75 15 54 70 63 5 arches
vsp-1448 MPS mazda 37 swept twin 93 68 16 56 70 60 3 sport
vsp-1463 CX30 mazda 49 slit ring 92 62 10 48 73 64 7 arches
vsp-1473 CX9 mazda 48 blade ring 94 70 11 49 71 63 7 chrome
vsp-1474 540C mcl 34 wave curve 81 47 11 55 74 65 0 race
vsp-1475 570GT mcl 36 wave curve 89 53 10 55 73 64 7 race
vsp-1476 570S mcl 35 wave curve 82 48 11 55 74 65 4 race
vsp-1477 600LT mcl 38 wave curve 84 44 11 55 75 65 6 race
vsp-1478 650S mcl 37 wave grid 84 44 08 53 74 65 4 race
vsp-1479 675LT mcl 39 wave grid 84 43 08 52 75 66 6 race
vsp-1481 GT mcl 42 blade slit 89 54 09 54 73 64 3 race
vsp-1482 12C mcl 36 swept grid 83 43 08 52 73 65 0 race
vsp-2063 GRANDIS triton 39 swept pillar 96 76 23 64 65 55 1 plain
vsp-2068 LANCER jet 44 cut triangle 74 41 16 55 69 59 5 plain
vsp-2074 OUTLANDER triton 48 blade span 96 77 16 55 69 61 4 chrome
vsp-2082 PAJERO triton 41 swept tower 96 79 15 52 68 61 5 rugged
vsp-2083 PAJERO triton 50 split pillar 96 78 14 51 69 63 4 rugged
vsp-2089 MURANO nissan 48 swept hook 91 63 14 53 71 62 7 sweep
vsp-2104 C7 pixel 57 blade band 92 62 10 51 73 65 6 black
vsp-2138 ASTRA wing 42 swept curve 92 66 16 57 71 60 3 sport
vsp-2139 ASTRA wing 47 swept hook 91 61 13 57 72 61 6 sport
vsp-2151 CORSA wing 42 swept curve 94 68 18 62 69 59 4 rally
vsp-2219 ZAFIRA wing 42 box pillar 97 81 25 64 65 56 3 sport
vsp-2477 FABIA skoda 38 box block 96 77 21 59 67 58 6 sport
vsp-2600 S07 rods 52 blade band 95 73 15 54 70 63 7 chrome
vsp-2601 S09 rods 55 slit band 96 78 13 51 71 63 7 chrome
vsp-2602 ACTYON slots 37 swept block 91 58 11 49 71 62 5 arches
vsp-2609 KYRON bars 38 swept pillar 95 75 15 52 68 61 5 rugged
vsp-2610 NOMAD wing 41 cut block 91 59 11 50 70 62 4 arches
vsp-2622 SWIFT hex 46 swept square 95 74 19 58 68 59 6 sport
vsp-2623 G05 rods 44 swept span 96 78 17 56 69 61 4 chrome
vsp-2624 T400 frame 52 cut tower 96 77 12 47 71 64 6 spare
vsp-2625 T300 land 46 round tower 98 87 17 46 67 61 5 spare
vsp-2626 T500 land 55 box tower 97 83 14 49 69 63 7 spare
vsp-2627 T700 frame 53 round tower 97 79 12 47 71 64 6 spare
vsp-2628 T4 diamond 48 split band 94 72 16 55 70 63 6 black
vsp-2629 T7 diamond 51 slit band 94 73 14 53 71 63 7 black
vsp-2630 T8 rods 52 blade band 96 77 13 52 70 63 7 chrome
vsp-2631 T9 rods 55 slit band 95 75 13 50 71 64 8 chrome
vsp-2646 GT86 jet 42 swept ring 79 41 08 44 71 61 4 sport
vsp-2649 HILUX triton 49 cut tower 46 38 15 47 68 62 5 bed
vsp-2678 K50 rods 51 blade band 96 78 13 51 70 63 4 chrome
jetta-7 JETTA vw 49 cut hook 79 44 12 49 71 62 7 sweep
polo-lift POLO vw 47 cut hook 85 48 13 52 70 61 4 plain
vsp-2928 GTI vw 38 oval block 95 73 21 59 68 58 0 sport
vsp-2929 GTI vw 45 cut block 95 73 19 57 69 59 4 sport
vsp-2930 GTI vw 48 blade hook 94 71 17 56 70 61 8 sport
vsp-2931 WRC vw 45 cut block 94 70 19 57 70 59 3 rally
vsp-2968 TAIGO vw 48 blade band 92 62 12 54 72 63 4 black
vsp-3085 S90 volvo 42 thor hook 76 42 07 45 71 63 7 chrome
vsp-3145 XC60 volvo 43 thor pillar 94 71 11 49 70 63 4 chrome
vsp-3162 WEY05 diamond 51 blade claw 94 70 11 51 71 63 7 chrome
vsp-3163 WEY07 diamond 55 split band 96 77 13 52 70 64 7 chrome
vsp-3164 X7 diamond 49 blade band 94 74 14 54 70 62 4 arches
vsp-3165 X8 diamond 52 blade band 96 77 14 53 70 63 7 chrome
`;
const bodies={};
const {designs}=require('./race-series.cjs');
const kinds={
 // half roof width / body half width, B pillar / half length, floor,
 // corner sweep front and rear, glass heel and header drop (mm)
 suv:[.777,-.063,.219,.225,.143,.143,.031],
 cross:[.748,-.071,.181,.254,.166,.171,.041],
 fast:[.711,-.079,.176,.269,.191,.216,.054],
 sedan:[.716,-.072,.148,.257,.185,.156,.051],
 lift:[.69,-.082,.139,.278,.215,.183,.062],
 compact:[.719,-.166,.139,.263,.165,.187,.052],
 coupe:[.683,-.185,.127,.289,.218,.193,.068],
 mid:[.638,-.174,.113,.321,.196,.222,.086],
 estate:[.739,-.073,.149,.246,.151,.146,.036],
 hatch:[.738,-.077,.146,.249,.163,.152,.04],
 van:[.832,.006,.201,.181,.118,.089,.023],
 pickup:[.78,-.032,.221,.221,.112,.099,.022],
 mpv:[.774,-.06,.166,.229,.154,.128,.03]
};
const trims={speciale:'SPECIALE',xx:'SF90 XX',gto:'599 GTO',tdf:'F12 TDF',speed:'SPEED',rs500:'RS500',super:'LP570',perf:'N PERF',gr:'SUPRA GR',gs:'GSI',nur:'OPC',t:'CALI T',dcat:'D-CAT',v12:'LUSSO V12',gt:'GT',sport:'SPORT'};
const dates={'vsp-2090':2010,'vsp-2101':2026,'vsp-919':2023,'vsp-1106':2026,'vsp-1128':2013,'vsp-2174':2013,'vsp-2493':2021,'vsp-2603':2013,'vsp-2944':2014};
for(const row of rows.trim().split('\n')){
 const [base,tag,face,width,head,rear,...params]=row.split(' ');
 const [a,b,c,d,backY,frontY,rim]=params.slice(0,7).map(Number);
 const [kit,...versions]=params.slice(7);
 const [model,code,shape,year,sizes]=designs[base];
 const brand=model.split(' ')[0];
 const [L,W,H,wb,over,R]=sizes.map((x,i)=>x/(i<2?200:100));
 const [rw,pillar,clear,bf,br,heel,drop]=kinds[shape];
 const bed=shape==='pickup',mid=shape==='mid',coupe=shape==='coupe',fast=shape==='fast';
 const high=['suv','cross','fast','pickup','van'].includes(shape),longroof=['estate','hatch','compact','mpv','van','cross','suv'].includes(shape);
 const spare=kit==='spare',rugged=spare||kit==='rugged'||bed,black=kit==='black';
 const tt=brand==='Ferrari',mc=face==='mcl',gt=tt||mc||kit==='race'||kit==='tour',sls=face==='sls',supra=face==='supra';
 const sport=gt||['sport','rally'].includes(kit),sportWagon=tt&&shape==='estate';
 const widthRatio=sportWagon?.68:rw+(rugged?.019:0)-(black?.021:0);
 const back=H*backY/100,front=Math.max(2*R+.088,H*frontY/100);
 const thin=['blade','slit','split','thor','wave','wedge'].includes(head);
 const angular=['box','round','stack'].includes(head);
 const headDrop=thin?.047:angular?.093:.071;
 const nose=bf+(angular?-.027:head==='swept'||head==='fin'?.043:0);
 const slope=mid?.184:coupe?.164:rugged?.115:angular?.125:head==='swept'?.187:.148;
 const trunk=br+(rear==='pillar'?-.027:rear==='curve'?.031:0);
 const cutback=longroof||bed?.033:gt?.072:.054;
 const kink=rugged?.047:gt?.079:black?.095:.065;
 const corner=heel+(kit==='sweep'?.029:sportWagon?.069:black?.022:0);
 const bp=sls?-.616:bed?-.063:coupe||mid?L*pillar-.027:sportWagon?-.432:L*pillar;
 const cabin=[back,front,-L*a/100,-L*b/100,L*c/100,L*d/100,W*widthRatio,bp];
 const sections=[nose,trunk,clear,slope,cutback,.36+width*.002];
 const quarter=[corner,kink,drop+(sportWagon?.021:0),angular?.034:gt?.054:.044,fast||black?.069:angular?.039:.048,corner*.62];
 for(const [index,trim]of ['',...versions].entries()){
  const key=base+(trim?'-'+trim:''),late=trim==='fl';
  const track=!!trims[trim]||trim==='tsi'||trim==='v8'&&tag==='IS';
  const performance=sport||track;
  const stance=performance?.032:rugged?.026:.016;
  const f=front-(gt?.084:high?.132:.11),r=back-(performance?.106:.138);
  const height=clear-(performance&&!gt?.013:0);
  const lips=kit==='rally'?.277:rugged?.139:black?.226:.176;
  const wing=trim==='xx'||trim==='super'||tag==='600LT'||tag==='EVO';
  const roofBlack=black||trim==='rs500'||trim==='gto'||trim==='xx'||trim==='super'||tag==='600LT';
  const shift=index===2?5:index===1?3:0;
  const wheel=(rim+shift)%9;
  const note=late?' FL':trim?' '+trim.toUpperCase():'';
  const title=trims[trim]||tag;
  if(bodies[key]||!Number.isFinite(W)||!(a>b&&d>c))throw Error('Invalid body record '+row);
  bodies[key]={base,id:'catalog-'+base,tag,face,head,rear,brand,kit,shape,trim,index,late,note,track,performance,
   width:width/100,mid,high,gt,mc,tt,rugged,longroof,sportWagon,roofBlack,bed,spare,fixedWing:wing,
   fleet:true,apex:true,catalog:true,trims:true,coach:true,name:title,wheel,cabin,sections:[...sections.slice(0,2),height,...sections.slice(3)],quarter,
   swept:fast||mid||coupe||sportWagon||shape==='lift'||kit==='sweep',
   lip:longroof?lips:0,lift:track?-.018:sport?-.009:0,
   flank:[r-.071,r,(r+f)/2-.053,f,f-slope*.74],shoulder:[-stance*.49,stance,-stance*.438,stance*.91,-stance*.56],
   plate:[gt?.349:face==='spindle'?.428:.453,bed?.36:gt?.417:.47],
   wing:[head==='fin'?.35:thin?.246:angular?.154:.23,rear==='pillar'?.116:rear==='band'?.235:rear==='hook'?.264:.193,headDrop,rear==='tower'?.24:.119]}
 }
}
function register(target){
 for(const [key,r]of Object.entries(bodies)){
  const [name,code,shape,year,dims,glass]=designs[r.base];
  const date=r.late?dates[r.base]||year:r.trim==='t'?2014:year;
  target[key]=[name,code+r.note,shape,date,dims,glass]
 }
}

// Front and rear details are tessellated on the actual curved bumper surface.
function ends(ref,tools,outlet){
 const {dir,insert,stripe,patch,map,wrap,ell,both,seq,emblem,W,L,floor}=tools;
 const {face,tag,head,rear,brand,kit,shape,trim,index,late,high,gt,mc,tt,rugged,performance,track,bed,spare}=ref;
 const front=dir===1,one=(...f)=>f.includes(face),is=(...v)=>v.includes(tag);
 const vw=face==='vw',lex=face==='spindle',smart=face==='smart',sls=face==='sls',supra=face==='supra';
 const sport=performance||trim==='tsi'||kit==='black',pale=track?'iron':sport?'rim':'metal';
 const w=ref.width+(late?.022:0),slim=head==='slit'||head==='split';
 const wide=(n,y,mat='metal',r=.008,depth=.025,arc=.006)=>stripe(mat,[[-n,y+arc],[0,y],[n,y+arc]],r,depth);
 const open=(pts,frame='iron')=>insert('black',both(pts),frame,.012);
 const bars=(n,y,h,width,mat=pale,r=.008)=>{
  for(let j=0;j<n;j++){const v=j/(n-1);wide(typeof width==='function'?width(v):width,y+h*v,mat,r)}
 };
 const ribs=(n,lo,hi,width,r=.008,mat=pale,lean=.027)=>{
  for(let j=-n;j<=n;j++){
   const k=j/n;stripe(mat,[[width*k,lo+.036*Math.abs(k)],[(width+lean)*k,hi-.017*Math.abs(k)]],r,.026)
  }
 };
 const grid=(width,lo,count,step=.074,mat='rim')=>{
  for(let i=0;i<count;i++){
   const y=lo+i*step;
   for(let j=-10;j<=10;j++){
    const x=(j+i%2*.5)*step;
    if(Math.abs(x)>width-step*.33)continue;
    stripe(mat,[[x-step*.51,y],[x,y+step*.52],[x+step*.51,y]],.004,.022);
    if(i>0)stripe('iron',[[x-step*.51,y],[x,y-step*.45],[x+step*.51,y]],.004,.021)
   }
  }
 };
 if(front){
  if(vw||one('wing','renault','skoda','tiger','nissan','ripple','triton','slots')){
   const low=one('skoda','nissan','ripple')?.478:one('wing','tiger')?.626:.565;
   open(one('tiger')?[[.118,low+.058],[w-.091,low],[w,.796],[w-.119,.842],[.13,.783]]:
    one('ripple')?[[.229,.51],[w,.737],[w-.033,.812]]:
    [[w-.118,low],[w-.023,low+.071],[w,.839],[w-.096,.866]],pale);
   if(one('skoda','slots'))ribs(one('skoda')?7:4,low+.02,.837,w-.086,one('slots')?.021:.008);
   else if(one('ripple'))for(let j=0;j<3;j++){
    const a=w-.045-.078*j;stripe('rim',[[-a,.783],[-a+.119,.562+.058*j],[0,.54+j*.064],[a-.119,.562+.058*j],[a,.783]],.009,.028)
   }else if(one('nissan','renault'))stripe('metal',[[-w,.83],[-.213,low+.027],[.213,low+.027],[w,.83]],.029,.03);
   else if(one('tiger'))grid(w-.092,.688,2,.057);
   else bars(vw?4:2,low+.045,.175,w-.072,'rim',.007);
   if(vw)wide(w,.692,tag==='GTI'?'ruby':tag==='WRC'?'blue':'metal',.012,.036);
   if(one('wing','triton'))wide(w-.029,.774,'chrome',.016,.031,.061);
   if(one('triton'))for(const s of [-1,1])stripe('metal',[[s*.806,.609],[s*.469,.464],[s*.437,.341],[s*.775,.118]],.022,.031);
   open([[.45,.104],[.423,.308],[.303,low-.083]]);
   if(sport)grid(.338,.154,3);else bars(3,.155,.152,.381,'rim')
  }else if(one('spindle')){
   open([[.495,.108],[.567,.166],[.36,.588],[.478,.873],[.246,.897]],'chrome');
   for(let j=0;j<12;j++){const h=.16+j*.061;wide(.316+Math.abs(.563-h)*.414,h,'rim',.007)}
   if(is('LX')&&ref.base==='vsp-1410')bars(6,.211,.536,v=>.433-.107*Math.sin(Math.PI*v),'metal',.021)
  }else if(one('pixel','diamond','mesh','honey','hex','shield','inf','mazda','ford')){
   const deep=one('pixel','diamond','mesh','shield','honey'),lo=deep?.148:one('inf','mazda')?.389:.265;
   const highEdge=slim?.772:.841;
   open(one('shield','mazda')?[[.041,lo],[w-.066,lo+.21],[w,.763],[w-.127,.861],[.094,.84]]:
    one('pixel')?[[w-.195,.121],[w,.582],[w-.038,highEdge]]:
    one('inf')?[[.288,.362],[w-.014,.427],[w-.054,.661],[w,.828],[w-.136,.868]]:
    [[w-.129,lo],[w,lo+.219],[w-.032,highEdge-.108],[w-.145,highEdge]],one('pixel')?'paint':pale);
   if(one('pixel','diamond')){
    const step=one('pixel')?.081:.091;
    for(let i=0;i<7;i++)for(let j=-7;j<=7;j++){
     const x=step*(j+.5*(i%2)),y=.197+i*.085;
     if(Math.abs(x)>w-.069-.11*Math.max(0,1-i/4))continue;
     const r=.009+.012*Math.abs(x)/w;
     stripe(one('diamond')?'chrome':'paint',[[x-r,y+r],[x,y-r],[x+r,y+r]],.007,.026)
    }
   }else if(one('mazda','shield'))bars(6,lo+.1,.739-lo,v=>(w-.044)*(.52+.48*Math.sqrt(v)),'rim',.009);
   else grid(w-.087,lo+.058,deep?8:one('inf')?5:6);
   if(!deep&&lo>.35){open([[.391,.099],[.307,.275]]);wide(.302,.163,'rim')}
   if(one('mazda'))stripe('chrome',[[-.701,.632],[-w,.732],[-.294,.456],[0,.38],[.294,.456],[w,.732],[.701,.632]],.015,.035)
  }else if(one('mcl','wedge','italy','supra','smooth')){
   if(supra){
    open([[.273,.093],[.226,.344],[.124,.425]]);
    grid(.201,.125,4);
    wide(.353,.071,'iron',.026)
   }else if(tt&&!ref.mid){
    open([[w-.112,.124],[w,.272],[w-.041,.46],[w-.181,.548]]);
    grid(w-.112,.168,4);
    if(is('599','CALI','FF'))bars(3,.228,.185,w-.081,'metal',.01)
   }else{
    open([[w-.045,.083],[w,.183],[w*.54,.299],[.048,.25]]);
    if(mc||tt)wide(w-.016,.117,'rim',.01)
   }
  }else if(one('bentley','sls','volvo','smart')){
   open(smart?[[.292,.492],[w,.652],[w-.034,.829],[.18,.874]]:
    [[w-.044,sls?.39:.45],[w,.551],[w-.021,.804],[w-.097,.859]],'chrome');
   if(face==='volvo'){
    ribs(6,.48,.827,w-.051,.008,'metal',.004);
    stripe('chrome',[[-w+.025,.485],[w-.041,.836]],.013,.031)
   }else grid(w-.057,.508,4,.071,face==='bentley'?'metal':'rim');
   if(sls)wide(w-.029,.683,'metal',.029);
   open([[.457,.109],[.361,.315]]);bars(2,.159,.092,.366,'rim')
  }else{
   const deep=one('rods','frame','land','slats','ribs','jet','caddy'),lo=deep?.19:.473;
   open(one('jet')?[[w,.112],[w-.07,.451],[w-.148,.747]]:
    one('caddy')?[[.095,.256],[w-.066,.392],[w,.804],[w-.121,.886]]:
    [[w-.094,lo],[w,lo+.142],[w-.018,.773],[w-.087,.878]],pale);
   if(one('rods','ribs'))ribs(8,lo+.044,.834,w-.091,.011,one('ribs')?'rim':'metal',one('ribs')?.072:.022);
   else if(one('jet'))grid(w-.145,.184,7);
   else if(one('caddy'))bars(5,.379,.409,v=>w-.116+v*.072,'metal',.016);
   else bars(one('slats')?9:one('land')?4:5,lo+.066,.747-lo,w-.073,one('land')?'metal':'rim',one('land')?.026:.012);
   if(one('frame','land'))wide(w-.036,.804,'metal',.02);
   if(!deep){open([[.413,.098],[.329,.381]]);bars(3,.146,.143,.342,'rim')}
  }
  if(sport||gt||rugged)wide(.811,.074,rugged?'metal':'iron',rugged?.018:.023,.029,.023)
 }else{
  open([[.821,.067],[.878,.16],[.769,.246],[.396,.207],[.217,.264]]);
  if(gt||sport)for(let j=-3;j<=3;j++)if(!is('458')||Math.abs(j)>2)stripe('rim',[[j*.094,.049],[j*.091,.202]],.009,.032);
  if(rear==='band'||trim==='xx'){
   wide(.731,.74,'ruby',.034,.018);wide(.792,.749,'red',.008,.036)
  }else if(rear==='span'||rugged&&!spare||kit==='chrome')wide(.748,.683,'metal',.01,.026);
  if(mc||tt&&ref.mid||rear==='grid'){
   open([[.786,.549],[.954,.664],[.931,.839],[.613,.884],[.135,.852]],'iron');
   if(trim==='xx')wide(.856,.791,'red',.012,.033);
   if(tag==='458'&&!trim)outlet(patch,0,L+.032,floor+.031)
  }
  if(bed){
   wide(.848,.894,'rim',.011);
   insert('iron',both([[.131,.686],[.124,.778]]),'metal',.016)
  }
 }
 for(const s of [-1,1]){
  const side=pts=>pts.map(([x,y])=>[x*s,y]);
  const line=(mat,pts,r=.009,d=.026)=>stripe(mat,side(pts),r,d);
  const lens=(pts,mat=front?'lamp':'ruby')=>{insert(mat,side(pts),'dark',.014);wrap(s,pts)};
  const oval=(x,y,a,b,mat,border,tilt=0)=>insert(mat,side(seq(28,u=>{
   const f=u*6.283185;return [x+a*Math.cos(f)+tilt*Math.sin(f),y+b*Math.sin(f)]
  }).slice(0,-1)),border,.019);
  if(front){
   const x=Math.min(.636,w+.024),y=late?.715:.682;
   if(['round','oval','twin'].includes(head)){
    const twin=head==='twin',z=twin?.581:.734;
    oval(z,.716,twin?.123:.149,twin?.175:.182,'lamp','metal',head==='oval'?.036:0);
    emblem(s*z,.716,twin?.08:.096,'led',.033);
    if(twin){oval(.844,.702,.092,.126,'lamp','metal');emblem(s*.844,.702,.052,'led',.032)}
    if(head==='round')line('led',[[.697,.72],[.958,.725]],.01,.04)
   }else if(head==='stack'){
    lens([[.627,.531],[.663,.831],[.919,.937],[.973,.883],[.898,.432],[.768,.394]]);
    for(const level of [.557,.734])emblem(.778*s,level,.047,'metal',.032);
    line('led',[[.679,.787],[.888,.853],[.852,.502]],.012)
   }else if(head==='fin'||head==='wave'||head==='wedge'){
    const wave=head==='wave',fin=head==='fin';
    lens(wave?[[.402,.643],[.477,.778],[.784,.901],[.969,.819],[.831,.566],[.659,.532],[.644,.669]]:
     fin?[[.546,.658],[.722,.921],[.961,.976],[.89,.681],[.756,.539],[.591,.548]]:
     [[.433,.692],[.893,.945],[.963,.882],[.827,.63],[.582,.562]]);
    line('led',wave?[[.45,.672],[.524,.739],[.781,.849],[.897,.792],[.796,.598]]:
     [[.587,.634],[.763,.801],[.875,.883]],.011);
    emblem(.728*s,.683,.043,'metal',.031);
    if(fin)for(let i=0;i<4;i++)line('led',[[.752+.038*i,.739+.037*i],[.791+.038*i,.737+.037*i]],.006)
   }else{
    const poly=slim?[[x,.783],[x+.064,.831],[.974,.892],[.958,.758],[.768,.723],[x+.031,.738]]:
     head==='box'?[[x,.577],[x,.817],[.916,.857],[.981,.779],[.956,.539],[.703,.519]]:
     head==='swept'?[[x,.592],[x+.13,.765],[.956,.951],[.983,.827],[.889,.583],[x+.138,.503]]:
     head==='claw'?[[x,.761],[.938,.901],[.984,.811],[.897,.658],[.816,.478],[.745,.592],[x+.026,.654]]:
     [[x,y+.033],[x+.057,y+.111],[.828,.863],[.982,.827],[.948,head==='cut'?.61:.684],[.727,.598],[x+.047,y-.073]];
    lens(poly);
    if(head==='split'){
     line('led',[[x+.018,.786],[.76,.779],[.938,.844]],.01);
     insert('black',side([[.626,.304],[.639,.638],[.882,.669],[.926,.318]]),'iron',.015);
     for(const z of [.712,.825])emblem(z*s,.504,.043,'metal',.03);
     line('led',[[.874,.601],[.878,.391]],.009)
    }else if(head==='thor'){
     line('led',[[x+.017,.725],[.93,.772]],.012);
     line('led',[[.816,.658],[.803,.821]],.013)
    }else if(head==='slit'||head==='blade'||head==='claw'||late){
     line('led',[[x+.024,slim?.798:.737],[.802,slim?.806:.785],[.935,.823]],.009);
     if(!slim)for(let j=0;j<(supra?5:3);j++)line('led',[[.706+.043*j,.698],[.741+.043*j,.748]],.007);
     if(head==='claw')line('led',[[.916,.807],[.857,.663],[.817,.535]],.012)
    }else{
     const box=head==='box';
     for(const z of [x+(.911-x)*.29,x+(.911-x)*.71])emblem(s*z,box?.689:.708,.041,'metal',.029);
     line('led',[[x+.038,box?.613:.679],[.759,box?.584:.642],[.914,box?.599:.722]],.009)
    }
    if(lex)line('led',[[.485,.612],[.61,.474],[.846,.608]],.013);
    if(tag==='GTI')line('ruby',[[x,.69],[.742,.678]],.012)
   }
   if(head!=='split'){
    const lo=gt?.401:Math.max(.489,w+.048),hi=gt?.51:performance?.438:.362;
    const vent=supra?[[.347,.099],[.434,.442],[.864,.541],[.842,.259],[.748,.129]]:
     mc?[[.321,.089],[.528,.405],[.613,.526],[.903,.471],[.816,.122]]:
     [[lo,.132],[lo+.028,hi-.042],[.874,hi],[.919,.181],[.837,.115]];
    insert('black',side(vent),sport?'iron':pale,.015);
    if(gt)line('iron',[[.431,.134],[.746,.164],[.865,.414]],.018);
    else if(rugged||head==='swept')emblem(s*.765,.247,.043,'chrome',.032);
    else for(let j=0;j<2;j++)line(j||!track?'rim':'metal',[[lo+.04,.195+.067*j],[.837,.219+.067*j]],.008)
   }
  }else{
   const blade=rear==='blade'||rear==='slit'||rear==='band';
   if(rear==='ring'||rear==='twin'||rear==='pair'){
    const rings=rear==='ring'?[.736]:[.583,.826];
    for(const z of rings){
     const x=rings.length===1?.123:.096;
     if(rear==='pair'){
      const outline=[[z-x,.669],[z-.074,.781],[z+x,.809],[z+.079,.649]];
      insert('ruby',side(outline),'iron',.023);line('red',[...outline,outline[0]],.01,.036)
     }else{
      oval(z,.731,x,x*1.31,'ruby','iron');
      emblem(s*z,.731,x*.66,'red',.035);
      emblem(s*z,.731,x*.347,'metal',.034)
     }
    }
   }else if(rear==='pillar'||rear==='tower'){
    const z=rear==='tower'?.748:.702;
    lens([[z,.426],[z+.023,.841],[.973,.904],[.98,.411],[.842,.367]]);
    line('red',[[z+.034,.467],[z+.062,.803],[.927,.834],[.914,.466]],.013);
    for(let i=0;i<2;i++)line(i?'ruby':'metal',[[z+.041,.546+i*.079],[.927,.552+i*.079]],.01)
   }else if(rear==='grid'||mc){
    line('ruby',[[.339,.775],[.757,.827],[.93,.724],[.781,.616],[.67,.654]],.026,.03);
    line('red',[[.341,.776],[.754,.831],[.922,.728],[.795,.638]],.011,.052);
    if(rear==='grid')for(let j=0;j<5;j++)line('red',[[.45+.063*j,.665],[.491+.063*j,.71]],.006,.04)
   }else{
    const x=blade?.312:rear==='block'||rear==='square'?.516:rear==='curve'?.417:.354;
    const yy=late?.782:.749;
    const poly=rear==='triangle'?[[.321,.801],[.972,.87],[.938,.56],[.651,.571]]:
     rear==='square'||rear==='block'?[[x,.584],[x,.824],[.963,.858],[.981,.571],[.738,.515]]:
     rear==='curve'||rear==='oval'?[[x,.714],[.583,.847],[.893,.862],[.978,.771],[.918,.596],[.695,.537],[.546,.584]]:
     blade?[[x,.709],[x+.006,.78],[.788,.839],[.989,.851],[.962,.716],[.823,.641],[.576,.703]]:
     [[x,.674],[x+.027,.794],[.723,.843],[.98,.826],[.96,.622],[.71,.54],[.59,.609]];
    lens(poly);
    if(rear==='claw')line('red',[[.744,.771],[.913,.783],[.903,.659],[.721,.609],[.524,.681]],.014);
    else if(rear==='square')line('red',[[.556,.631],[.564,.779],[.886,.789],[.895,.634],[.562,.629]],.013);
    else if(rear==='triangle')for(const z of [.698,.865])emblem(s*z,.71,.057,'red',.033);
    else{
     line('red',[[x+.041,yy],[.747,.789],[.925,.781],[.869,blade?.721:.649],[.715,blade?.713:.609]],.012);
     if(rear==='hook')line('red',[[.711,.611],[.614,.661],[.434,.712]],.01);
     if(!blade)line(rear==='block'?'metal':'ruby',[[x+.092,.67],[.809,.704]],.009)
    }
   }
   line('ruby',[[.694,.306],[.873,.329]],.011);
   if(mc||tag==='SF90'){
    if(tag!=='600LT'){
     const x=tag==='SF90'?.348:.503,y=tag==='SF90'?.668:rear==='grid'?.612:.302;
     oval(x,y,.081,.078,'black','metal')
    }
   }else if(is('458','488','F8')){
    outlet(patch,s*(tag==='458'&&!trim?.116:.574),L+.032,floor+.031)
   }else if(is('CALI')&&!trim){
    for(const h of [0,.101])outlet(patch,s*.588,L+.023,floor+h)
   }else if(is('FORTWO','FORFOUR','CORSA')||tag==='FOCUS'&&ref.base==='vsp-1017'){
    outlet(patch,s*.056,L+.021,floor)
   }else if(tt||face==='wedge'||is('I30N','GTI','EMPOW','UNI-K')||track&&lex){
    for(const x of [.502,.623])outlet(patch,s*x*W,L+.02,floor)
   }else if(!bed&&(sport||index||kit==='chrome'||s===-1)){
    outlet(patch,s*.608*W,L+.018,floor,one('sls','bentley','spindle')||kit==='chrome')
   }
  }
 }
}
module.exports={bodies,register,ends};
