import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','')
def w(p,o): open(R+p,'w').write(json.dumps(o,ensure_ascii=False,indent=1)+'\n')
E='search-excerpt'
def S(id,title,url,pub,official,rev=None,access=E): return dict(id=id,title=title,url=url,publisher=pub,official=official,revision=rev,access=access,accessed='2026-12-30')
src=[
S('eta12','ETA Technical Communication CT 6498-1, FDE 482382 12','https://portal.eta.ch/en/technicaldocuments/index/pdf/id/1914/','ETA SA',True,'12, 06.05.2025','full-document'),
S('eta12_esi','ETA Technical Communication CT 6498-1, ESI 482403 12 (English, Spanish, Italian)','https://portal.eta.ch/en/technicaldocuments/index/pdf/id/1915/','ETA SA',True,'12','full-document'),
S('seiko_manual','Seiko 4R35/4R36/4R37/4R38/4R39 instruction manual: specifications and 4R37 setting','https://www.seikowatches.com/instructions/html/SEIKO_4R35_4R36_4R37_4R38_4R39_4R71_4R72_EN/BONDSYkqbeszsf.html','Seiko',True,None,'full-document'),
S('kibble','2013 Seiko 5 Sports Automatic 24 Hour 42mm SSA065K1','https://kibblewatches.co.uk/products/2013-seiko-5-sports-automatic-24-hour-42mm-ssa065k1','Kibble Watches',False),
S('s5finder','Seiko 5 Finder: SSA065','https://www.watchsleuth.com/seiko5finder/search/?MOD=SSA065','WatchSleuth',False),
S('watchspree','Seiko 5 Sports SSA065K1','https://www.watchspree.com.sg/products/seiko-5-sports-automatic-ssa065k1','Watchspree',False),
S('seiko_4r37a','Seiko Cal. 4R37A Parts List / Technical Guide','https://www.cousinsuk.com/pdf/skus/9024_4r37a.pdf','Seiko (copy hosted by Cousins UK)',True,None,'full-document'),
S('eta_product','ETA Mecaline 6498-1 Unitas product page','https://www.eta.ch/en/our-products/mechanical-movements/mecaline/eta-mecaline-6498-1-unitas-unavailable','ETA SA',True),
S('emmywatch','ETA 6498-1 movement and parts listing','https://www.emmywatch.com/db/movement/eta--6498-1/','EmmyWatch',False),
S('calibercorner','ETA/Unitas Caliber 6498-1','https://calibercorner.com/eta-caliber-6498-1/','Caliber Corner',False),
S('ranfft','ETA 6498-1 caliber information','https://ranfft.org/caliber/4258-ETA-6498-1','Ranfft DB',False),
S('wrt_build','Building an ETA 6498 watch (walkthrough)','https://www.watchrepairtalk.com/topic/2651-building-an-eta-6498-watch/','Watch Repair Talk',False),
S('wus_assembly','Need help with 6498 assembly','https://www.watchuseek.com/threads/need-help-with-6498-assembly.4562009/','WatchUSeek',False),
S('atlas','6497-1 reconstruction with train tooth counts','https://github.com/chelslava/movement-atlas/pull/19','movement-atlas (community)',False),
S('monochrome','Tissot Heritage Petite Seconde review','https://monochrome-watches.com/tissot-heritage-petite-seconde-value-proposition-review-price/','Monochrome Watches',False),
S('watchmaxx','Tissot T119.405.16.037.00 listing','https://www.watchmaxx.com/tissot-watch-t119-405-16-037-00','WatchMaxx',False),
S('watchcharts','Tissot Heritage Petite Seconde 42 market data','https://watchcharts.com/watch_model/14066-tissot-heritage-petite-seconde-42-t119-405-16-037-00/overview','WatchCharts',False),
S('sjx','Hands-on: Tissot Heritage Petite Second','https://watchesbysjx.com/2018/09/tissot-heritage-petite-second-review.html','SJX Watches',False),
S('rolex_124060','Submariner m124060-0001','https://www.rolex.com/en-us/watches/submariner/m124060-0001','Rolex',True),
S('rolex_126334','Datejust 41 m126334-0001','https://www.rolex.com/en-us/watches/datejust/m126334-0001','Rolex',True),
S('rolex_126710','GMT-Master II m126710grnr-0003','https://www.rolex.com/en-us/watches/gmt-master-ii/m126710grnr-0003','Rolex',True),
S('rolex_126500','Cosmograph Daytona m126500ln-0001','https://www.rolex.com/en-us/watches/cosmograph-daytona/m126500ln-0001','Rolex',True),
S('rolex_news_gmt','The Rolex GMT-Master II models','https://newsroom.rolex.com/watches/oyster-collection/gmt-master-ii','Rolex',True),
S('tissot_prx80','PRX Powermatic 80 T137.407.11.041.00','https://www.tissotwatches.com/en-us/t1374071104100.html','Tissot',True),
S('wb_prx80','Tissot T137.407.11.041.00','https://watchbase.com/tissot/x/t137-407-11-041-00','WatchBase',False),
S('wp_prx80','Tissot PRX Powermatic 80 T137.407.11.041.00','https://www.thewatchpages.com/watches/tissot-prx-powermatic-80-t1374071104100','The Watch Pages',False),
S('tissot_prxq','PRX 40mm T137.410.11.041.00','https://www.tissotwatches.com/en-za/T1374101104100.html','Tissot',True),
S('uhrenpark','Tissot PRX T137.410.11.041.00 listing','https://www.uhren-park.de/product_info.php/language/en/info/p23945_TISSOT--PRX--T137-410-11-041-00.html','Uhren-Park',False),
S('tissot_sea','Seastar 1000 Powermatic 80 T120.407.11.041.03','https://tissotwatches.com/en-us/T1204071104103.html','Tissot',True),
S('wb_squelette','T-Complication Squelette T070.405.16.411.00','https://watchbase.com/tissot/t-classic/t070-405-16-411-00','WatchBase',False),
S('tissot_squelette','T-Complication Squelette T070.405.16.411.00','https://www.tissotwatches.com/en-us/T0704051641100.html','Tissot',True),
S('seiko_srpd55','Seiko 5 Sports SRPD55','https://www.seikowatches.com/us-en/products/5sports/SRPD55','Seiko',True),
S('seiko_srpd55_me','Seiko 5 Sports SRPD55 (Middle East page)','https://www.seikowatches.com/middleeast-en/products/5sports/srpd55','Seiko',True),
S('seiko_srpb41','Presage SRPB41J1','https://www.seikowatches.com/us-en/products/presage/srpb41j1','Seiko',True),
S('seiko_spb143','Prospex SPB143J1','https://www.seikowatches.com/au-en/products/prospex/spb143j1','Seiko',True),
S('seiko_spb143_ph','Prospex SPB143J1 (Philippines page)','https://www.seikowatches.com/ph-en/products/prospex/SPB143J1','Seiko',True),
S('seiko_sne573','Prospex SNE573','https://www-sc.seikowatches.com/us-en/products/prospex/sne573','Seiko',True),
S('omega_3861','Speedmaster Moonwatch 310.30.42.50.01.001 product sheet','https://www.omegawatches.com/media/pdf/watches/product-sheet/dk/en-gb/31030425001001-en-gb.pdf','Omega',True),
S('wb_3861','Omega 310.30.42.50.01.001','https://watchbase.com/omega/speedmaster/310-30-42-50-01-001','WatchBase',False),
S('omega_8800','Seamaster Diver 300M 210.30.42.20.01.001 product sheet','https://www.omegawatches.com/media/pdf/watches/product-sheet/se/en-gb/21030422001001-en-gb.pdf','Omega',True),
S('omega_321','Speedmaster Calibre 321 311.30.40.30.01.001','https://www.omegawatches.com/en-us/watch-omega-speedmaster-calibre-321-chronograph-39-7-mm-31130403001001','Omega',True),
S('omega_4061','Constellation 28 mm 131.10.28.60.02.001','https://www.omegawatches.com/en-us/watch-omega-constellation-quartz-28-mm-13110286002001','Omega',True),
S('ap_16202','Royal Oak "Jumbo" 16202ST.OO.1240ST.02','https://www.audemarspiguet.com/us/en/watch-collection/royal-oak/16202ST.OO.1240ST.02','Audemars Piguet',True),
S('ap_15510','Royal Oak Selfwinding 15510ST.OO.1320ST.06','https://www.audemarspiguet.com/en/watch-collection/royal-oak/15510ST.OO.1320ST.06','Audemars Piguet',True),
S('ap_26240','Royal Oak Chronograph 26240ST.OO.1320ST.06','https://www.audemarspiguet.com/com/en/watch-collection/royal-oak/26240ST.OO.1320ST.06.html','Audemars Piguet',True),
]
w('sources.json',dict(note='access says how each source was read. full-document was opened and read, with page numbers recorded in the movement data. search-excerpt was seen only as a search-engine excerpt, so check the original.',sources=src))
F=lambda v,s,*r,**k:dict(v=v,s=s,src=list(r),**k)
L=lambda en,es:dict(en=en,es=es)
def P(id,en,es,no,side,needs,tool,fen,fes,scr=(),price=0,clean='machine',nos='confirmed',src='eta12',lube=(),ords='approximation',**k):
    return dict(id=id,name=L(en,es),no=no,noStatus=nos if no else 'unverified',noSrc=[src] if no else [],side=side,needs=needs,needsStatus=ords,tool=tool,fn=L(fen,fes),screws=list(scr),price=price,clean=clean,lube=list(lube),**k)
def SC(id,n,code,drv,thread='right',s='confirmed',src=('eta12',),**k): return dict(id=id,n=n,code=code,driver=drv,thread=thread,s=s,src=list(src) if s!='approximation' else [],**k)
def LB(id,en,es,ok,s='confirmed',src=('eta12',),**k): return dict(id=id,name=L(en,es),ok=ok,s=s,src=list(src),**k)
def M(id,pos,gtin,page,en,es,side,needs,fen,fes,scr=(),price=0,lube=(),tool='tweezers',**k):
    """Movement part whose position number, order and oil points were read in CT 6498-1 rev. 12."""
    return P(id,en,es,f'Pos. {pos}'+(f', GTIN {gtin}' if gtin else ' (GTIN depends on variant)'),side,needs,tool,fen,fes,scr,price,lube=lube,ords='confirmed',needsSrc=['eta12'],page=page,**k)
mv=dict(id='eta_6498_1',maker='ETA SA',name='ETA 6498-1',category='partially-documented',document='CT 6498-1 rev. 12',
path=['barrel','barrel_bridge','ratchet_wheel','click','centre_wheel','third_wheel','fourth_wheel','escape_wheel','train_bridge','pallet_fork','pallet_bridge','balance'],
tight=['barrel_bridge','train_bridge','pallet_bridge','balance','ratchet_wheel'],crown_winding=['crown_wheel','winding_pinion','sliding_pinion'],
hazard=['pallet_fork','ratchet_wheel','click','barrel_bridge','train_bridge','pallet_bridge'],stem='screw',auto=[],calendar=[],variants=['balance','fourth_wheel'],
limits=dict(s='approximation',src=[],kind='mean',note='Game criteria. CT 6498-1 gives no rate tolerances.'),
facts=dict(
 type=F('manual-winding','confirmed','eta_product'),
 layout=F('Hunter (savonnette): hours, minutes, small seconds, crown at 3','confirmed','eta12','eta_product',page='1, 18'),
 frequency_vph=F(18000,'confirmed','eta12',unit='vph',page='1'),
 jewels=F(17,'confirmed','eta12',page='1'),
 lift_angle=F(44,'confirmed','eta12',unit='deg',page='1',note='ETA calls it the typical lift angle.'),
 power_reserve=F(46,'confirmed','eta12',unit='h',page='1',note='ETA minimum figure. The simulation uses this figure.'),
 power_reserve_typical=F(52,'confirmed','eta12',unit='h',page='1'),
 diameter=F(36.6,'confirmed','eta12',unit='mm',page='1'),
 height=F(4.5,'confirmed','eta12',unit='mm',page='1'),
 stop_seconds=F('None: the seconds keep running while the hands are set','confirmed','eta12',page='18'),
 shock=F('Incabloc, upper and lower','confirmed','eta12',page='3'),
 stem=F('S1.20, length 30.00','confirmed','eta12',page='3'),
 epilame=F('Fixodrop ES/BS 8981 on the winding stem, winding pinion and sliding pinion after washing','confirmed','eta12',page='6-7',note='Not simulated as a step.'),
 document_conflict=F('Positions 13 and 14','confirmed','eta12',page='3, 10-11',note='The parts list names 13 the third wheel and 14 the second (seconds) wheel. The drawing on p. 10 puts 13 on the wheel with the long seconds pivot, underneath 14. Part numbers here follow the list; the order follows the drawing.'),
 regulator=F('Etachron stud, standardised; regulator pointer FHF','confirmed','eta12',page='3'),
 ratchet_teeth=F(56,'partial','calibercorner'),
 escape_teeth=F(15,'partial','atlas'),
 escape_note=F('ETA refers to Specific Information IS 29 for the escape wheel','confirmed','eta12',page='11',note='IS 29 was not obtained.'),
 train=F(dict(barrel=84,centre_pinion=12,centre=80,third_pinion=10,third=60,fourth_pinion=8,fourth=70,escape_pinion=7,escape=15),'approximation','atlas',note='Centre-to-escape counts come from a community 6497-1 reconstruction and give exactly 600:1. The barrel and centre-pinion counts are invented for the simulation.'),
 amplitude_ref=F('270-315 deg fully wound, above 200 deg at 24 h, beat error under 0.5 ms','partial','ranfft',note='General reference from a hobbyist database. NOT an ETA tolerance.'),
 rate_tolerance=F(None,'unverified',note='Not given in CT 6498-1 rev. 12.'),
 screw_torque=F(None,'unverified'),endshake=F(None,'unverified'),
 oil_quantity=F('Only described in words: large quantity at the crown wheel ring, very small quantity under the hour wheel','partial','eta12',page='13, 17'),winding_turns=F(None,'unverified'),
 mainspring=F(None,'unverified',note='Mainspring dimensions, torque and barrel-wall lubrication were not found.')),
lubricants=[
 dict(id='9010',name='Moebius 9010',role=L('Fine oil','Aceite fino'),s='confirmed',src=['eta12']),
 dict(id='hp1300',name='Moebius HP-1300',role=L('Thick oil','Aceite espeso'),s='confirmed',src=['eta12']),
 dict(id='hp1300sc',name='Moebius HP-1300 SC',role=L('Thick oil, SC grade','Aceite espeso, tipo SC'),s='confirmed',src=['eta12']),
 dict(id='9501',name='Moebius 9501',role=L('Grease','Grasa'),s='confirmed',src=['eta12']),
 dict(id='9504',name='Moebius 9504',role=L('Grease','Grasa'),s='confirmed',src=['eta12']),
 dict(id='9415',name='Moebius 9415',role=L('Pallet-stone lubricant','Lubricante de paletas'),s='confirmed',src=['eta12'])],
sim=dict(s='approximation',note='Educational parameters tuned to give plausible behaviour. None of these is an ETA figure.',barrel_torque_Nmm=5.9,balance_inertia_kgm2=1.25e-9,Q=205,coulomb_Nm=2.6e-9,escapement_eff=0.40,stage_eff=0.95,dose_window=[0.35,0.75],screw_ok=[0.5,1.25],screw_shear=1.75),
parts=[ # in ETA's order of assembly, p. 6-17
 P('main_plate','Main plate','Platina','Pos. 1 (GTIN depends on variant)','base',[],'holder','The foundation. It carries the lower jewels and every other component.','La base. Lleva los rubíes inferiores y todos los demás componentes.',price=95,fixed=True,page='6'),
 # time setting mechanism, p. 6-7
 M('setting_lever','2','7613226015791','6-7','Setting lever','Tirete','dial',['main_plate'],'Locks the stem and moves the yoke between winding and hand-setting.','Retiene la tija y mueve la báscula entre carga y puesta en hora.',[SC('setting_lever_screw',1,'900',1.2,stem=True,note='ETA p. 7 and 18: turn it by two turns at most.')],9,[LB('setting_lever_pivot','Setting lever pivot','Pivote del tirete',['hp1300'])]),
 M('winding_pinion','3','7613226038585','6-7','Winding pinion','Piñón de remontoir','dial',['main_plate'],'Meshes with the crown wheel to wind the watch.','Engrana con la rueda de corona para dar cuerda.',price=10,lube=[LB('winding_pinion_teeth','Winding pinion teeth and bore','Dientes y agujero del piñón de remontoir',['9504'])]),
 M('sliding_pinion','4','7613226048331','6-8','Sliding pinion','Piñón corredizo','dial',['main_plate','winding_pinion'],'Slides on the stem square between winding and hand-setting.','Se desliza por el cuadrado de la tija entre carga y puesta en hora.',price=10,lube=[LB('sliding_pinion_groove','Sliding pinion teeth and groove','Dientes y ranura del piñón corredizo',['hp1300'])]),
 # handsetting mechanism, p. 8-9
 M('yoke','6','7613226056435','8-9','Yoke','Báscula','dial',['sliding_pinion'],'Fork that moves the sliding pinion.','Horquilla que mueve el piñón corredizo.',price=8,lube=[LB('yoke_pivot','Yoke pivot and nose','Pivote y punta de la báscula',['hp1300'])]),
 M('yoke_spring','7','7613226054288','8-9','Yoke spring','Muelle de báscula','dial',['yoke'],'Holds the yoke towards the winding position. It can fly away if released carelessly.','Mantiene la báscula en posición de carga. Puede salir disparado si se suelta sin cuidado.',price=6,flies=True),
 M('setting_wheel','8','7613226039353','8-9','Setting wheel (first)','Rueda de transmisión (primera)','dial',['main_plate'],'Takes the turn from the sliding pinion when setting the hands. The two setting wheels are identical.','Recibe el giro del piñón corredizo al poner en hora. Las dos ruedas de transmisión son idénticas.',price=8,lube=[LB('setting_post_1','First setting wheel post','Eje de la primera rueda de transmisión',['hp1300'])]),
 M('setting_wheel_2','9','7613226039353','8-9','Setting wheel (second)','Rueda de transmisión (segunda)','dial',['main_plate','setting_wheel'],'Passes the turn on to the minute wheel.','Pasa el giro a la rueda de minutería.',price=8,lube=[LB('setting_post_2','Second setting wheel post','Eje de la segunda rueda de transmisión',['hp1300'])]),
 M('minute_wheel','10','','8-9','Minute wheel','Rueda de minutería','dial',['main_plate','setting_wheel_2'],'First half of the 12:1 reduction from the minute hand to the hour hand.','Primera mitad de la reducción 12:1 entre minutero y horario.',price=9),
 M('setting_jumper','11','','8-9','Setting lever jumper','Muelle flexible de tirete','dial',['setting_lever','yoke_spring','setting_wheel','setting_wheel_2','minute_wheel'],'Clicks the setting lever into its two positions and covers the keyless works.','Fija el tirete en sus dos posiciones y cubre el mecanismo.',[SC('jumper_screw',1,'901',1.2,note='Countersunk screw.')],12,[LB('jumper_notch','Jumper and setting lever pin','Muelle y espiga del tirete',['hp1300'])]),
 # basic movement, p. 10-11
 M('escape_wheel','12','','10-11','Escape wheel','Rueda de escape','bridge',['main_plate'],'Hands energy to the pallet fork one tooth at a time, twice per tooth.','Entrega energía al áncora diente a diente, dos veces por diente.',price=28,lube=[LB('escape_pivots','Escape wheel pivots','Pivotes de la rueda de escape',['9010'])]),
 M('fourth_wheel','14','','10-11','Fourth (seconds) wheel','Rueda de segundos','bridge',['main_plate'],'Turns once a minute. Its long pivot carries the small seconds hand at 6. ETA calls it the second wheel.','Da una vuelta por minuto. Su pivote largo lleva el segundero a las 6.',price=24,lube=[LB('fourth_pivots','Seconds wheel pivots','Pivotes de la rueda de segundos',['9010'])]),
 M('third_wheel','13','7613226007574','10-11','Third wheel','Rueda primera (tercera)','bridge',['main_plate','fourth_wheel'],'Steps the train up between the centre and seconds wheels. The seconds wheel lies underneath it.','Multiplica entre la rueda de centro y la de segundos. La rueda de segundos queda debajo.',price=22,lube=[LB('third_pivots','Third wheel pivots','Pivotes de la rueda tercera',['hp1300'])]),
 M('centre_wheel','15','7613226033887','10-11','Centre wheel','Rueda de centro','bridge',['main_plate','third_wheel'],'Turns once an hour and carries the cannon pinion on the dial side.','Da una vuelta por hora y lleva el piñón de minutos por el lado de la esfera.',price=26,lube=[LB('centre_pivots','Centre wheel pivot, dial side','Pivote de la rueda de centro, lado esfera',['hp1300'],note='ETA draws the oil on the dial side. The simulation applies it from the bridge side.')]),
 M('train_bridge','16','','10-11','Train wheel bridge','Puente de rodaje','bridge',['escape_wheel','fourth_wheel','third_wheel','centre_wheel'],'Holds the upper pivots of the going train. Check that every wheel is free before tightening.','Sujeta los pivotes superiores del rodaje. Comprueba que cada rueda gira libre antes de apretar.',[SC('train_bridge_screw',2,'902',1.6)],60),
 # p. 12-13
 M('barrel','17','','12-13','Barrel with mainspring','Barrilete con muelle real','bridge',['main_plate'],'Stores the energy. ETA: do not wash it. If it needs service, fit a new original part, which comes lubricated inside.','Almacena la energía. ETA: no lavar. Si necesita servicio, monta una pieza original nueva, que viene lubricada por dentro.',price=32,clean='exchange',lube=[LB('barrel_arbor','Barrel arbor, both ends','Árbol de barrilete, ambos extremos',['hp1300'])]),
 M('barrel_bridge','18','','12-13','Barrel bridge','Puente de barrilete','bridge',['barrel','train_bridge','setting_lever'],'Holds the barrel and carries the winding wheels. The setting lever screw must be in place before it goes on.','Sujeta el barrilete y lleva las ruedas de carga. El tornillo del tirete debe estar puesto antes de montarlo.',[SC('barrel_bridge_screw',3,'902',1.6)],70),
 M('crown_ring','19','7613226039001','12-13','Crown wheel ring','Aro de rueda de corona','bridge',['barrel_bridge'],'The bearing seat on which the crown wheel turns.','El asiento sobre el que gira la rueda de corona.',price=5,lube=[LB('crown_ring_seat','Crown wheel ring and seat','Aro y asiento de la rueda de corona',['hp1300sc'],qty=L('large quantity','gran cantidad'))]),
 M('crown_wheel','20','','12-13','Crown wheel','Rueda de corona','bridge',['crown_ring'],'Carries winding from the stem to the ratchet wheel. Its screw has a LEFT-HAND thread.','Transmite la carga de la tija al rochete. Su tornillo tiene rosca A IZQUIERDAS.',[SC('crown_wheel_screw',1,'903',1.6,'left')],12),
 M('click_spring','21','7613226052840','12-13','Click spring','Muelle de trinquete','bridge',['barrel_bridge'],'Presses the click into the ratchet teeth. One end sits in the small hole in the bridge.','Empuja el trinquete contra los dientes del rochete. Un extremo entra en el agujero del puente.',price=6),
 M('click','22','7613226054271','12-13','Click','Trinquete','bridge',['click_spring'],'Stops the ratchet wheel turning back, so the mainspring stays wound.','Impide que el rochete retroceda y mantiene cargado el muelle.',[SC('click_screw',1,'904',1.2)],9),
 M('ratchet_wheel','23','','12-13','Ratchet wheel','Rochete','bridge',['barrel_bridge','click'],'Square-fitted to the barrel arbor. Winding turns it and coils the mainspring.','Encajado en el cuadrado del árbol. Al dar cuerda gira y enrolla el muelle.',[SC('ratchet_screw',1,'905',1.6)],14),
 # p. 14-15
 M('cannon_pinion','24','','14-15','Driver cannon pinion','Cañón (piñón de minutos)','dial',['main_plate','centre_wheel','train_bridge'],'Friction-fitted to the centre arbor. It drives the minute hand and slips when setting the time.','Montado a fricción en el árbol de centro. Mueve el minutero y resbala al poner en hora.',price=16,tool='cannon_tool',lube=[LB('cannon_friction','Centre arbor under the cannon pinion','Árbol de centro bajo el cañón',['9501'])]),
 M('pallet_fork','25','7613226054523','14-15','Pallet fork','Áncora','bridge',['escape_wheel','train_bridge'],'Locks and releases the escape wheel and passes each impulse to the balance.','Bloquea y libera la rueda de escape y pasa cada impulso al volante.',price=38,clean='gentle',lube=[LB('pallet_stones','Pallet stones','Paletas',['9415']),LB('pallet_pivots','Pallet fork pivots','Pivotes del áncora',[],'partial',note='ETA shows no oil here. Oil on these pivots drags on the fork.')]),
 M('pallet_bridge','26','','14-15','Pallet bridge','Puente de áncora','bridge',['pallet_fork'],'Holds the upper pivot of the pallet fork.','Sujeta el pivote superior del áncora.',[SC('pallet_bridge_screw',2,'906',1.2)],18),
 M('balance','27 and 28','7613226041349 (balance)','14-15','Balance with bridge','Volante con puente','bridge',['pallet_bridge'],'The oscillator. The hairspring returns the wheel at a fixed rhythm that sets the time.','El oscilador. La espiral devuelve el volante a un ritmo fijo que marca el tiempo.',[SC('balance_screw',1,'902',1.6)],92,clean='gentle',lube=[LB('balance_jewels','Balance shock jewels, upper and lower','Rubíes antichoque del volante, superior e inferior',['9010'])]),
 # gear train, p. 16-17
 M('hour_wheel','29','','16-17','Hour wheel','Rueda de horas','dial',['cannon_pinion','minute_wheel'],'Turns once in 12 hours and carries the hour hand.','Da una vuelta en 12 horas y lleva la aguja horaria.',price=10,lube=[LB('hour_wheel_seat','Cannon pinion under the hour wheel','Cañón bajo la rueda de horas',['hp1300'],qty=L('very small quantity','cantidad muy pequeña'))]),
])
HARD=dict(barrel_bridge=['main_plate'],train_bridge=['main_plate'],click_spring=['barrel_bridge'],click=['barrel_bridge'],ratchet_wheel=['barrel','barrel_bridge'],
 crown_ring=['barrel_bridge'],crown_wheel=['barrel_bridge'],yoke_spring=['yoke'],cannon_pinion=['centre_wheel','train_bridge'],hour_wheel=['cannon_pinion'],
 hour_hand=['hour_wheel'],minute_hand=['cannon_pinion'],seconds_hand=['fourth_wheel','train_bridge'],stem_crown=['movement_in_case','setting_lever'],
 case_middle=[],main_plate=[],strap=[],crown_gasket=[],caseback_gasket=[],caseback=[],movement_in_case=['main_plate'])
def fix(o,extra={}):
    # 'hard' parts physically support this one; the rest of 'needs' only has to go underneath it first.
    for p in o['parts']:
        p['hard']={**HARD,**extra}.get(p['id'],['main_plate'])
        p['needs']=sorted(set(p['needs'])|set(p['hard']))
fix(mv)
w('movements/eta_6498_1.json',mv)
ca=dict(id='tissot_t119',maker='Tissot',model='Heritage Petite Seconde',reference='T119.405.16.037.00',movement='eta_6498_1',category='partially-documented',
facts=dict(
 calibre=F('ETA 6498-1','partial','monochrome','sjx'),
 diameter=F(42,'partial','monochrome',unit='mm'),thickness=F(11.35,'partial','monochrome',unit='mm',note='Another listing gives 11.40 mm.'),
 case_material=F('316L stainless steel, brushed and polished','partial','monochrome'),
 crystal=F('Domed sapphire with anti-reflective coating; sapphire case back','partial','monochrome'),
 water_resistance_bar=F(5,'partial','watchmaxx','monochrome',unit='bar',note='5 bar / 50 m from retail listings. No Tissot page was read.'),
 caseback=F(None,'unverified',note='No source describes how the case back is fixed. The simulation uses a generic screw-down back.'),
 lug_width=F(None,'unverified',note='One excerpt gives a 20 mm figure labelled lug-to-lug, which is implausible for a 42 mm case.'),
 pressure_procedure=F(None,'unverified'),
 production=F('Introduced 2018','partial','sjx'),
 market_price_usd=F(378,'partial','watchcharts',unit='USD',note='Pre-owned estimate, July 2026. It anchors in-game prices.')),
note=L('Case construction is an educational approximation. It is not Tissot geometry.','La construcción de la caja es una aproximación educativa. No es geometría de Tissot.'),
parts=[
 P('case_middle','Case with crystal','Caja con cristal',None,'base',[],'holder','Holds and protects the movement.','Aloja y protege el movimiento.',price=0,fixed=True),
 P('dial','Dial','Esfera',None,'dial',['hour_wheel','setting_jumper'],'tweezers','Held by feet clamped at the edge of the movement. Handle only by its rim.','Sujeta por patas en el borde del movimiento. Cógela solo por el canto.',[SC('dial_screw',2,'1-2',1.2,free=0.5,note='Dial fasteners, ETA p. 3 and 19. About 180 degrees unlocks them.')],85,clean='none'),
 P('hour_hand','Hour hand','Aguja horaria',None,'dial',['dial'],'hand_tool','Pressed on the hour wheel.','A presión sobre la rueda de horas.',price=12,clean='none',hand=True),
 P('minute_hand','Minute hand','Minutero',None,'dial',['hour_hand'],'hand_tool','Pressed on the cannon pinion. It must clear the hour hand.','A presión sobre el piñón de minutos. Debe librar la aguja horaria.',price=12,clean='none',hand=True),
 P('seconds_hand','Small seconds hand','Segundero pequeño',None,'dial',['dial'],'hand_tool','Pressed on the long fourth-wheel pivot at 6 o\'clock.','A presión sobre el pivote largo de la rueda de segundos, a las 6.',price=10,clean='none',hand=True),
 P('movement_in_case','Movement in case','Movimiento en caja',None,'case',['seconds_hand','minute_hand','balance','ratchet_wheel','crown_wheel'],'tweezers','The complete movement, dial and hands, held by case clamps.','El movimiento completo con esfera y agujas, sujeto por bridas.',[SC('clamp_screw',2,None,1.6,s='approximation')],0,clean='none',virtual=True),
 P('stem_crown','Stem and crown','Tija y corona','Pos. 5, GTIN 7613226053786','case',['movement_in_case','setting_lever'],'tweezers','Winds the watch and sets the hands. Released by easing the setting lever screw by two turns at most.','Da cuerda y pone en hora. Se libera aflojando el tornillo del tirete dos vueltas como máximo.',price=22,ords='partial',needsSrc=['eta12'],page='6, 18',lube=[LB('stem_points','Winding stem','Tija de remontoir',['hp1300'])],noNote='ETA fits the stem first, to hold the pinions. Here it goes in after casing, as on a finished watch.'),
 P('crown_gasket','Crown gasket','Junta de corona',None,'case',[],'tweezers','Seals the crown against its tube.','Sella la corona contra su tubo.',price=4,clean='none',seal=True,on='stem_crown'),
 P('caseback_gasket','Case back gasket','Junta de fondo',None,'case',['movement_in_case'],'tweezers','Seals the back. A hard or flattened gasket leaks.','Sella el fondo. Una junta dura o aplastada pierde.',price=4,clean='none',seal=True),
 P('caseback','Case back','Fondo',None,'case',['caseback_gasket','stem_crown','movement_in_case'],'case_wrench','Closes the case. Sapphire window over the movement.','Cierra la caja. Ventana de zafiro sobre el movimiento.',price=40,torque=True),
 P('strap','Strap','Correa',None,'case',[],'springbar_tool','Leather strap on spring bars. Shield the lugs from scratches.','Correa de piel con pasadores. Protege las asas de arañazos.',price=35,clean='none'),
])
for p in ca['parts']:
    if p['id']=='caseback': p['screws']=[SC('caseback_thread',1,None,0,s='approximation')]
fix(ca)
w('watches/tissot_t119.json',ca)
import data_seiko; data_seiko.build(globals())
def W(m,model,ref,cal,maker,typ,facts,s='confirmed'): return dict(maker=m,model=model,reference=ref,calibre=cal,movementMaker=maker,type=typ,status=s,facts=facts,playable=False)
c=F
cat=[
W('Tissot','Heritage Petite Seconde','T119.405.16.037.00','6498-1','ETA','Manual-winding',dict(power_reserve=c('at least 46 h, typically 52 h','confirmed','eta12'),water=c('5 bar','partial','watchmaxx'),jewels=c(17,'confirmed','eta12')),'partial'),
W('Tissot','PRX Powermatic 80','T137.407.11.041.00','Powermatic 80.111 (also listed as C07.111)','ETA','Automatic',dict(power_reserve=c('up to 80 h','confirmed','tissot_prx80'),water=c('10 bar','partial','wp_prx80'),calibre_note=c('Retail databases disagree on the calibre designation','partial','wb_prx80','wp_prx80')),'partial'),
W('Tissot','PRX Quartz 40 mm','T137.410.11.041.00','F06.115','ETA','Quartz analogue',dict(water=c('10 bar','partial','uhrenpark'),calibre=c('F06.115','partial','uhrenpark'),movement=c('Swiss quartz','confirmed','tissot_prxq')),'partial'),
W('Tissot','T-Complication Squelette','T070.405.16.411.00','6497-1','ETA','Manual-winding',dict(calibre=c('6497-1','partial','wb_squelette'),movement=c('Swiss manual-winding','confirmed','tissot_squelette'),water=c('5 bar','partial','wb_squelette')),'partial'),
W('Tissot','Seastar 1000 Powermatic 80','T120.407.11.041.03','Powermatic 80 (exact number not documented)','ETA','Automatic',dict(power_reserve=c('up to 80 h','confirmed','tissot_sea'),water=c('30 bar','confirmed','tissot_sea')),'partial'),
W('Rolex','Submariner','124060','3230','Rolex','Automatic',dict(power_reserve=c('approx. 70 h','confirmed','rolex_124060'),water=c('300 m','confirmed','rolex_124060'),rate=c('-2/+2 s/day after casing','confirmed','rolex_124060'))),
W('Rolex','Datejust 41','126334','3235','Rolex','Automatic, date',dict(power_reserve=c('approx. 70 h','confirmed','rolex_126334'),water=c('100 m','confirmed','rolex_126334'),rate=c('-2/+2 s/day after casing','confirmed','rolex_126334'))),
W('Rolex','GMT-Master II','126710GRNR','3285','Rolex','Automatic, GMT',dict(power_reserve=c('approx. 70 h','confirmed','rolex_news_gmt'),water=c('100 m','confirmed','rolex_126710'))),
W('Rolex','Cosmograph Daytona','126500LN','4131','Rolex','Automatic chronograph',dict(power_reserve=c('approx. 72 h','confirmed','rolex_126500'),water=c('100 m','confirmed','rolex_126500'))),
W('Seiko','Seiko 5 Sports','SRPD55','4R36','Seiko','Automatic with manual winding, day-date',dict(power_reserve=c('approx. 41 h','confirmed','seiko_srpd55'),jewels=c(24,'confirmed','seiko_srpd55'),water=c('10 bar','confirmed','seiko_srpd55_me'))),
W('Seiko','Presage','SRPB41J1','4R35','Seiko','Automatic with manual winding, date',dict(power_reserve=c('approx. 41 h','confirmed','seiko_srpb41'),jewels=c(23,'confirmed','seiko_srpb41'),frequency=c('21,600 vph','confirmed','seiko_srpb41'),water=c('5 bar','confirmed','seiko_srpb41'))),
W('Seiko','Prospex','SPB143J1','6R35','Seiko','Automatic with manual winding',dict(power_reserve=c('approx. 70 h','confirmed','seiko_spb143'),jewels=c(24,'confirmed','seiko_spb143'),rate=c('+25 to -15 s/day','confirmed','seiko_spb143'),water=c("200 m diver's",'confirmed','seiko_spb143_ph'))),
W('Seiko','Prospex Solar','SNE573','V147','Seiko','Solar quartz',dict(power_reserve=c('approx. 10 months','confirmed','seiko_sne573'),rate=c('+/-15 s/month','confirmed','seiko_sne573'),water=c("200 m diver's",'confirmed','seiko_sne573'))),
W('Omega','Speedmaster Moonwatch','310.30.42.50.01.001','3861','Omega','Manual-winding chronograph, Co-Axial',dict(certification=c('Master Chronometer (METAS)','confirmed','omega_3861'),power_reserve=c('50 h','partial','wb_3861'),water=c('5 bar','partial','wb_3861'))),
W('Omega','Seamaster Diver 300M','210.30.42.20.01.001','8800','Omega','Automatic, Co-Axial',dict(certification=c('Master Chronometer (METAS)','confirmed','omega_8800'),water=c('Not read for this exact reference','unverified'))),
W('Omega','Speedmaster Calibre 321','311.30.40.30.01.001','321','Omega','Manual-winding column-wheel chronograph',dict(power_reserve=c('55 h','confirmed','omega_321'),water=c('5 bar','confirmed','omega_321'))),
W('Omega','Constellation 28 mm','131.10.28.60.02.001','4061','Omega','Quartz analogue',dict(battery_life=c('48 months','confirmed','omega_4061'),water=c('3 bar','confirmed','omega_4061'))),
W('Audemars Piguet','Royal Oak Selfwinding','15510ST.OO.1320ST.06','4302','Audemars Piguet','Automatic',dict(power_reserve=c('70 h','confirmed','ap_15510'),jewels=c(32,'confirmed','ap_15510'),frequency=c('28,800 vph','confirmed','ap_15510'),diameter=c('32 mm','confirmed','ap_15510'),thickness=c('4.9 mm','confirmed','ap_15510'))),
W('Audemars Piguet','Royal Oak "Jumbo" Extra-Thin','16202ST.OO.1240ST.02','7121','Audemars Piguet','Automatic',dict(power_reserve=c('52 h','confirmed','ap_16202',note="AP's heritage site says 55 h."),jewels=c(33,'confirmed','ap_16202'),frequency=c('28,800 vph','confirmed','ap_16202'),water=c('50 m','confirmed','ap_16202'))),
W('Audemars Piguet','Royal Oak Selfwinding Chronograph','26240ST.OO.1320ST.06','4401','Audemars Piguet','Automatic chronograph',dict(water=c('50 m','confirmed','ap_26240')),'partial'),
]
cat.append(W('Seiko','Seiko 5 Sports 24-hour','SSA065K1','4R37','Seiko','Automatic with manual winding, date, 24-hour hand',dict(power_reserve=c('approx. 41 h','confirmed','seiko_manual'),jewels=c(24,'confirmed','seiko_4r37a'),frequency=c('21,600 vph','confirmed','seiko_4r37a'),water=c('10 bar','partial','watchspree')),'partial'))
for x in cat: x['playable']=x['reference'] in ('T119.405.16.037.00','SSA065K1')
w('catalogue.json',dict(note='Reference data only. Two watches are playable. Audemars Piguet has three verified references, one short of the four required.',watches=cat))
w('missing_documentation.json',[dict(item=i,impact=j,needed=k) for i,j,k in [
 ('ETA rate, amplitude and positional tolerances','QC uses a hobbyist reference range. CT 6498-1 rev. 12 gives none','An ETA quality or tolerance document'),
 ('ETA Specific Information IS 29 (escape wheel)','CT 6498-1 p. 11 refers to it for position 12. Its content is unknown','IS 29 from the ETA portal'),
 ('Oil quantities','ETA gives them only in words. The dose window is invented for play','ETA or Moebius application data'),
 ('ETA 6498-1 train tooth counts and mainspring data','Train is an approximation','Manufacturer drawing or a measured movement'),
 ('Exact 6498-1 part geometry','All 3D parts are educational approximations','Licensed CAD or measured movement'),
 ('Screw torque and thread dimensions','Torque scale is a unitless game value','Manufacturer data'),
 ('Tissot T119 case construction, gaskets and pressure procedure','Case back, clamps, gaskets and leak model are generic','Tissot service documentation'),
 ('Seiko 4R37A tooth counts, amplitude and mainspring data','Train counts and torque are invented to give the documented beat and reserve','Seiko drawing or a measured movement'),
 ('Seiko SSA065K1 official product page','Case data come from retail listings, which disagree on thickness and lug width','Seiko specification sheet for the reference'),
 ('Fourth Audemars Piguet reference','Catalogue quota of four not met','Official AP page for one more reference')]])
