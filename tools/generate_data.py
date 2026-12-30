import json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','')
def w(p,o): open(R+p,'w').write(json.dumps(o,ensure_ascii=False,indent=1)+'\n')
E='search-excerpt'
def S(id,title,url,pub,official,rev=None): return dict(id=id,title=title,url=url,publisher=pub,official=official,revision=rev,access=E,accessed='2026-12-30')
src=[
S('eta_ct_05','ETA Technical Communication CT 6498-1, FDE 482382 05','https://horotec.ch/medias/article/documents/6902e5202fcc9_TECH_ETA.6498-1.pdf','ETA SA (copy hosted by Horotec)',True,'05, 16.09.2010'),
S('eta_ct_esi','ETA Technical Communication CT 6498-1, ESI 482403 05','https://portal.eta.ch/en/technicaldocuments/index/pdf/id/1915/','ETA SA',True,'ESI 482403 05 (2014)'),
S('eta_ct_shop','ETA Technical Communication CT 6498-1 (FDE), current portal copy','https://shopb2b.eta.ch/technicaldocuments/index/pdf/id/1914/','ETA SA',True,'Revisions 06 (2015) to 06.05.2025 seen in excerpts; exact portal revision not confirmed'),
S('eta_ct_watchguy','ETA Technical Communication CT 6498-1 (hosted copy)','https://watchguy.co.uk/tmp/ETA_6498-1.pdf','ETA SA (third-party copy)',True),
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
w('sources.json',dict(note='Every source was read as a search-engine excerpt. The build environment blocks these hosts, so no PDF or page was opened in full, and page numbers could not be recorded.',sources=src))
F=lambda v,s,*r,**k:dict(v=v,s=s,src=list(r),**k)
L=lambda en,es:dict(en=en,es=es)
def P(id,en,es,no,side,needs,tool,fen,fes,scr=(),price=0,clean='machine',nos='confirmed',src='eta_ct_05',lube=(),ords='approximation',**k):
    return dict(id=id,name=L(en,es),no=no,noStatus=nos if no else 'unverified',noSrc=[src] if no else [],side=side,needs=needs,needsStatus=ords,tool=tool,fn=L(fen,fes),screws=list(scr),price=price,clean=clean,lube=list(lube),**k)
def SC(id,n,code,drv,thread='right',s='confirmed',src=('eta_ct_05',),**k): return dict(id=id,n=n,code=code,driver=drv,thread=thread,s=s,src=list(src) if s!='approximation' else [],**k)
def LB(id,en,es,ok,s='approximation',src=(),**k): return dict(id=id,name=L(en,es),ok=ok,s=s,src=list(src),**k)
mv=dict(id='eta_6498_1',maker='ETA SA',name='ETA 6498-1',category='partially-documented',
facts=dict(
 type=F('manual-winding','confirmed','eta_product'),
 layout=F('Hunter (savonnette): hours, minutes, small seconds at 6, crown at 3','confirmed','eta_product'),
 frequency_vph=F(18000,'partial','calibercorner','monochrome',unit='vph',note='Other retail listings give 19,800 or 28,800 vph. Rejected as inconsistent with the calibre databases.'),
 jewels=F(17,'partial','monochrome','emmywatch'),
 lift_angle=F(44,'partial','calibercorner','ranfft',unit='deg'),
 power_reserve=F(46,'partial','monochrome','calibercorner',unit='h',note="Conflict: ETA's current product page excerpt says 'typical 52 h'. The simulation uses 46 h."),
 diameter=F(36.6,'partial','calibercorner',unit='mm',note='Ranfft and EmmyWatch list 37.2 mm. Which diameter each measures is not confirmed.'),
 height=F(4.5,'partial','calibercorner',unit='mm'),
 regulator=F('Etachron','partial','eta_product'),
 ratchet_teeth=F(56,'partial','calibercorner'),
 escape_teeth=F(15,'partial','atlas'),
 train=F(dict(barrel=84,centre_pinion=12,centre=80,third_pinion=10,third=60,fourth_pinion=8,fourth=70,escape_pinion=7,escape=15),'approximation','atlas',note='Centre-to-escape counts come from a community 6497-1 reconstruction and give exactly 600:1. The barrel and centre-pinion counts are invented for the simulation.'),
 amplitude_ref=F('270-315 deg fully wound, above 200 deg at 24 h, beat error under 0.5 ms','partial','ranfft',note='General reference from a hobbyist database. NOT an ETA tolerance.'),
 rate_tolerance=F(None,'unverified',note='ETA rate, positional and isochronism tolerances were not found.'),
 screw_torque=F(None,'unverified'),endshake=F(None,'unverified'),
 oil_quantity=F(None,'unverified'),winding_turns=F(None,'unverified'),
 mainspring=F(None,'unverified',note='Mainspring dimensions, torque and barrel-wall lubrication were not found.')),
lubricants=[
 dict(id='9010',name='Moebius 9010',role=L('Fine oil','Aceite fino'),s='confirmed',src=['eta_ct_esi']),
 dict(id='hp1300',name='Moebius HP-1300',role=L('Thick oil','Aceite espeso'),s='confirmed',src=['eta_ct_esi'],note='Older ETA revisions list Moebius D5 instead.'),
 dict(id='9504',name='Moebius 9504',role=L('Grease','Grasa'),s='confirmed',src=['eta_ct_shop'],note='The 2014 revision lists Jismaa 124, and an older one Moebius 9501.'),
 dict(id='9415',name='Moebius 9415',role=L('Pallet-stone lubricant','Lubricante de paletas'),s='confirmed',src=['eta_ct_esi'])],
sim=dict(s='approximation',note='Educational parameters tuned to give plausible behaviour. None of these is an ETA figure.',barrel_torque_Nmm=5.9,balance_inertia_kgm2=1.25e-9,Q=205,coulomb_Nm=2.6e-9,escapement_eff=0.40,stage_eff=0.95,dose_window=[0.35,0.75],screw_ok=[0.5,1.25],screw_shear=1.75),
parts=[
 P('main_plate','Main plate','Platina',"100",'base',[],'holder','The foundation. It carries the lower jewels and every other component.','La base. Lleva los rubíes inferiores y todos los demás componentes.',price=95,fixed=True),
 # bridge side, bottom-up
 P('escape_wheel','Escape wheel','Rueda de escape',None,'bridge',['main_plate'],'tweezers','Hands energy to the pallet fork one tooth at a time, twice per tooth.','Entrega energía al áncora diente a diente, dos veces por diente.',price=28,lube=[LB('escape_pivots','Escape wheel pivots','Pivotes de la rueda de escape',['9010'])]),
 P('fourth_wheel','Fourth wheel','Rueda de segundos',None,'bridge',['main_plate'],'tweezers','Turns once a minute. Its long pivot carries the small seconds hand at 6.','Da una vuelta por minuto. Su pivote largo lleva el segundero a las 6.',price=24,lube=[LB('fourth_pivots','Fourth wheel pivots','Pivotes de la rueda de segundos',['9010'])]),
 P('third_wheel','Third wheel','Rueda tercera',"210",'bridge',['main_plate','fourth_wheel'],'tweezers','Steps the train up between the centre and fourth wheels. In the 6498 the fourth wheel lies underneath it.','Multiplica entre la rueda de centro y la de segundos. En el 6498 la rueda de segundos queda debajo.',price=22,src='emmywatch',nos='partial',ords='partial',needsSrc=['wus_assembly'],lube=[LB('third_pivots','Third wheel pivots','Pivotes de la rueda tercera',['9010'])]),
 P('centre_wheel','Centre wheel','Rueda de centro',None,'bridge',['main_plate','third_wheel'],'tweezers','Turns once an hour and carries the cannon pinion on the dial side.','Da una vuelta por hora y lleva el piñón de minutos por el lado de la esfera.',price=26,ords='partial',needsSrc=['wus_assembly'],lube=[LB('centre_pivots','Centre wheel pivots','Pivotes de la rueda de centro',['hp1300'])]),
 P('train_bridge','Train wheel bridge','Puente de rodaje',"110",'bridge',['escape_wheel','fourth_wheel','third_wheel','centre_wheel'],'tweezers','Holds the upper pivots of the going train. Check that every wheel is free before tightening.','Sujeta los pivotes superiores del rodaje. Comprueba que cada rueda gira libre antes de apretar.',[SC('train_bridge_screw',2,'5110',1.6)],60,src='emmywatch'),
 P('barrel','Barrel with mainspring','Barrilete con muelle real',"182",'bridge',['main_plate'],'tweezers','Stores the energy. The mainspring unwinds inside it and turns the toothed drum.','Almacena la energía. El muelle real se desenrolla dentro y hace girar el tambor dentado.',price=32,src='emmywatch',nos='partial',lube=[LB('barrel_arbor','Barrel arbor','Árbol de barrilete',['hp1300'])]),
 P('barrel_bridge','Barrel bridge','Puente de barrilete',"105",'bridge',['barrel','train_bridge'],'tweezers','Holds the barrel and carries the winding wheels. The setting lever screw must be in place before it goes on.','Sujeta el barrilete y lleva las ruedas de carga. El tornillo del tirete debe estar puesto antes de montarlo.',[SC('barrel_bridge_screw',3,'5105',1.6)],70,ords='partial',needsSrc=['wrt_build']),
 P('click_spring','Click spring','Muelle de trinquete',"430",'bridge',['barrel_bridge'],'tweezers','Presses the click into the ratchet teeth.','Empuja el trinquete contra los dientes del rochete.',price=6),
 P('click','Click','Trinquete',"425",'bridge',['click_spring'],'tweezers','Stops the ratchet wheel turning back, so the mainspring stays wound.','Impide que el rochete retroceda y mantiene cargado el muelle.',[SC('click_screw',1,None,1.2,s='approximation')],9),
 P('ratchet_wheel','Ratchet wheel','Rochete',"415",'bridge',['barrel_bridge','click'],'tweezers','Square-fitted to the barrel arbor. Winding turns it and coils the mainspring.','Encajado en el cuadrado del árbol. Al dar cuerda gira y enrolla el muelle.',[SC('ratchet_screw',1,None,1.6,s='confirmed')],14),
 P('crown_ring','Crown wheel ring','Aro de rueda de corona',"422",'bridge',['barrel_bridge'],'tweezers','The bearing seat on which the crown wheel turns.','El asiento sobre el que gira la rueda de corona.',price=5,lube=[LB('crown_ring_seat','Crown wheel ring (part 422)','Aro de rueda de corona (pieza 422)',['hp1300','9504'],'partial',['eta_ct_shop'],note='ETA confirms part 422 is lubricated. The product could not be read, so either lubricant is accepted.')]),
 P('crown_wheel','Crown wheel','Rueda de corona',"420",'bridge',['crown_ring'],'tweezers','Carries winding from the stem to the ratchet wheel. Its screw has a LEFT-HAND thread.','Transmite la carga de la tija al rochete. Su tornillo tiene rosca A IZQUIERDAS.',[SC('crown_wheel_screw',1,None,1.6,'left')],12),
 P('pallet_fork','Pallet fork','Áncora',None,'bridge',['escape_wheel','train_bridge'],'tweezers','Locks and releases the escape wheel and passes each impulse to the balance.','Bloquea y libera la rueda de escape y pasa cada impulso al volante.',price=38,clean='gentle',lube=[LB('pallet_stones','Pallet stones','Paletas',['9415'],'partial',['eta_ct_esi']),LB('pallet_pivots','Pallet fork pivots','Pivotes del áncora',[],note='Left dry in general trade practice. Oil here drags on the fork.')]),
 P('pallet_bridge','Pallet bridge','Puente de áncora',"125",'bridge',['pallet_fork'],'tweezers','Holds the upper pivot of the pallet fork.','Sujeta el pivote superior del áncora.',[SC('pallet_bridge_screw',2,'5125',1.2,src=('eta_ct_esi',))],18,nos='partial',noNote='Inferred from the screw code 5125.'),
 P('balance','Balance with bridge','Volante con puente',"721",'bridge',['pallet_bridge'],'tweezers','The oscillator. The hairspring returns the wheel at a fixed rhythm that sets the time.','El oscilador. La espiral devuelve el volante a un ritmo fijo que marca el tiempo.',[SC('balance_screw',1,'5121',1.6,s='partial',src=('eta_ct_esi',))],92,clean='gentle',src='emmywatch',lube=[LB('balance_jewels','Balance pivots (shock settings)','Pivotes del volante (antichoque)',['9010'])]),
 # dial side
 P('setting_lever','Setting lever','Tirete',"443",'dial',['main_plate'],'tweezers','Locks the stem and moves the yoke between winding and hand-setting.','Retiene la tija y mueve la báscula entre carga y puesta en hora.',price=9,lube=[LB('keyless','Keyless works friction points','Puntos de roce del mecanismo de remontoir',['9504'])]),
 P('winding_pinion','Winding pinion','Piñón de remontoir',"410",'dial',['main_plate'],'tweezers','Meshes with the crown wheel to wind the watch.','Engrana con la rueda de corona para dar cuerda.',price=10),
 P('sliding_pinion','Sliding pinion','Piñón corredizo',"407",'dial',['main_plate','winding_pinion'],'tweezers','Slides on the stem square between winding and hand-setting.','Se desliza por el cuadrado de la tija entre carga y puesta en hora.',price=10),
 P('yoke','Yoke','Báscula',"435",'dial',['sliding_pinion'],'tweezers','Fork that moves the sliding pinion.','Horquilla que mueve el piñón corredizo.',price=8),
 P('yoke_spring','Yoke spring','Muelle de báscula',"440",'dial',['yoke'],'tweezers','Holds the yoke towards the winding position. It can fly away if released carelessly.','Mantiene la báscula en posición de carga. Puede salir disparado si se suelta sin cuidado.',price=6,flies=True),
 P('setting_wheel','Setting wheel','Rueda de transmisión',None,'dial',['main_plate'],'tweezers','Links the sliding pinion to the minute wheel when setting the hands.','Une el piñón corredizo con la rueda de minutería al poner en hora.',price=8),
 P('minute_wheel','Minute wheel','Rueda de minutería',None,'dial',['main_plate','setting_wheel'],'tweezers','First half of the 12:1 reduction from the minute hand to the hour hand.','Primera mitad de la reducción 12:1 entre minutero y horario.',price=9),
 P('setting_jumper','Setting lever jumper','Muelle flexible de tirete',"445",'dial',['setting_lever','yoke_spring','setting_wheel','minute_wheel'],'tweezers','Clicks the setting lever into its two positions and covers the keyless works.','Fija el tirete en sus dos posiciones y cubre el mecanismo.',[SC('jumper_screw',1,None,1.2,s='approximation')],12),
 P('cannon_pinion','Cannon pinion','Piñón de minutos',"240",'dial',['main_plate','centre_wheel','train_bridge'],'cannon_tool','Friction-fitted to the centre arbor. It drives the minute hand and slips when setting the time.','Montado a fricción en el árbol de centro. Mueve el minutero y resbala al poner en hora.',price=16,lube=[LB('cannon_friction','Cannon pinion friction seat','Asiento de fricción del piñón de minutos',['hp1300','9504'])]),
 P('hour_wheel','Hour wheel','Rueda de horas',None,'dial',['cannon_pinion','minute_wheel'],'tweezers','Turns once in 12 hours and carries the hour hand.','Da una vuelta en 12 horas y lleva la aguja horaria.',price=10),
])
HARD=dict(barrel_bridge=['main_plate'],train_bridge=['main_plate'],click_spring=['barrel_bridge'],click=['barrel_bridge'],ratchet_wheel=['barrel','barrel_bridge'],
 crown_ring=['barrel_bridge'],crown_wheel=['barrel_bridge'],yoke_spring=['yoke'],cannon_pinion=['centre_wheel','train_bridge'],hour_wheel=['cannon_pinion'],
 hour_hand=['hour_wheel'],minute_hand=['cannon_pinion'],seconds_hand=['fourth_wheel','train_bridge'],stem_crown=['movement_in_case','setting_lever'],
 case_middle=[],main_plate=[],strap=[],crown_gasket=[],caseback_gasket=[],caseback=[],movement_in_case=['main_plate'])
def fix(o):
    # 'hard' parts physically support this one; the rest of 'needs' only has to go underneath it first.
    for p in o['parts']:
        p['hard']=HARD.get(p['id'],['main_plate'])
        p['needs']=sorted(set(p['needs'])|set(p['hard']))
for p in mv['parts']:
    if p['id']=='setting_lever':
        p['screws']=[SC('setting_lever_screw',1,None,1.2,stem=True,note='ETA: loosen by two turns at most to release the stem.')]
    if p['id']=='barrel_bridge': p['needs'].append('setting_lever')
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
 P('dial','Dial','Esfera',None,'dial',['hour_wheel','setting_jumper'],'tweezers','Held by feet clamped at the edge of the movement. Handle only by its rim.','Sujeta por patas en el borde del movimiento. Cógela solo por el canto.',[SC('dial_screw',2,None,1.2,s='approximation')],85,clean='none'),
 P('hour_hand','Hour hand','Aguja horaria',None,'dial',['dial'],'hand_tool','Pressed on the hour wheel.','A presión sobre la rueda de horas.',price=12,clean='none',hand=True),
 P('minute_hand','Minute hand','Minutero',None,'dial',['hour_hand'],'hand_tool','Pressed on the cannon pinion. It must clear the hour hand.','A presión sobre el piñón de minutos. Debe librar la aguja horaria.',price=12,clean='none',hand=True),
 P('seconds_hand','Small seconds hand','Segundero pequeño',None,'dial',['dial'],'hand_tool','Pressed on the long fourth-wheel pivot at 6 o\'clock.','A presión sobre el pivote largo de la rueda de segundos, a las 6.',price=10,clean='none',hand=True),
 P('movement_in_case','Movement in case','Movimiento en caja',None,'case',['seconds_hand','minute_hand','balance','ratchet_wheel','crown_wheel'],'tweezers','The complete movement, dial and hands, held by case clamps.','El movimiento completo con esfera y agujas, sujeto por bridas.',[SC('clamp_screw',2,None,1.6,s='approximation')],0,clean='none',virtual=True),
 P('stem_crown','Stem and crown','Tija y corona',"401",'case',['movement_in_case','setting_lever'],'tweezers','Winds the watch and sets the hands. Released by easing the setting lever screw by two turns at most.','Da cuerda y pone en hora. Se libera aflojando el tornillo del tirete dos vueltas como máximo.',price=22,ords='partial',needsSrc=['eta_ct_05']),
 P('crown_gasket','Crown gasket','Junta de corona',None,'case',[],'tweezers','Seals the crown against its tube.','Sella la corona contra su tubo.',price=4,clean='none',seal=True,on='stem_crown'),
 P('caseback_gasket','Case back gasket','Junta de fondo',None,'case',['movement_in_case'],'tweezers','Seals the back. A hard or flattened gasket leaks.','Sella el fondo. Una junta dura o aplastada pierde.',price=4,clean='none',seal=True),
 P('caseback','Case back','Fondo',None,'case',['caseback_gasket','stem_crown','movement_in_case'],'case_wrench','Closes the case. Sapphire window over the movement.','Cierra la caja. Ventana de zafiro sobre el movimiento.',price=40,torque=True),
 P('strap','Strap','Correa',None,'case',[],'springbar_tool','Leather strap on spring bars. Shield the lugs from scratches.','Correa de piel con pasadores. Protege las asas de arañazos.',price=35,clean='none'),
])
for p in ca['parts']:
    if p['id']=='caseback': p['screws']=[SC('caseback_thread',1,None,0,s='approximation')]
fix(ca)
w('watches/tissot_t119.json',ca)
def W(m,model,ref,cal,maker,typ,facts,s='confirmed'): return dict(maker=m,model=model,reference=ref,calibre=cal,movementMaker=maker,type=typ,status=s,facts=facts,playable=False)
c=F
cat=[
W('Tissot','Heritage Petite Seconde','T119.405.16.037.00','6498-1','ETA','Manual-winding',dict(power_reserve=c('46 h','partial','monochrome'),water=c('5 bar','partial','watchmaxx'),jewels=c(17,'partial','monochrome')),'partial'),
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
cat[0]['playable']=True
w('catalogue.json',dict(note='Reference data only. Just one watch is playable. Audemars Piguet has three verified references, one short of the four required.',watches=cat))
w('missing_documentation.json',[dict(item=i,impact=j,needed=k) for i,j,k in [
 ('ETA 6498-1 lubrication diagram (locations and quantities)','Lubrication points are approximations; dose windows are invented for play','ETA CT 6498-1, full PDF'),
 ('ETA 6498-1 assembly order pages','Order comes from walkthrough excerpts plus mechanical necessity','ETA CT 6498-1, full PDF'),
 ('ETA rate, amplitude and positional tolerances','QC uses a hobbyist reference range','ETA CT 6498-1, full PDF'),
 ('ETA 6498-1 train tooth counts and mainspring data','Train is an approximation','Manufacturer drawing or a measured movement'),
 ('Exact 6498-1 part geometry','All 3D parts are educational approximations','Licensed CAD or measured movement'),
 ('Screw torque and thread dimensions','Torque scale is a unitless game value','Manufacturer data'),
 ('Tissot T119 case construction, gaskets and pressure procedure','Case back, clamps, gaskets and leak model are generic','Tissot service documentation'),
 ('Seiko 4R35/4R36 technical guide','Second playable movement cannot start','Seiko technical guide PDF'),
 ('Fourth Audemars Piguet reference','Catalogue quota of four not met','Official AP page for one more reference')]])
