#!/usr/bin/env python3
"""Builds easy/trades.js: the list of professions, each with an icon, a colour and three usual lines.
Icons: Lucide (ISC licence, see easy/icons-license.txt). Run: python3 tools/trades.py <folder of lucide-static icons>"""
import re,sys,json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SRC=sys.argv[1]
# id icon colour | ar | fr | en | lines: unit:ar/fr/en ; ...      units: m2 u h d ml mo kg
D='''
paint paint-roller 0|الدهان|Peinture|Painting|m2:دهان الجدران/Peinture des murs/Wall painting;m2:دهان السقف/Peinture du plafond/Ceiling painting;m2:تحضير الجدران/Préparation des murs/Wall preparation
plumb droplets 5|السباكة|Plomberie|Plumbing|u:إصلاح تسرب الماء/Réparation de fuite/Leak repair;u:تركيب سخان الماء/Pose de chauffe-eau/Water heater installation;u:تركيب حوض الحمام/Pose de lavabo/Basin installation
elec plug-zap 2|الكهرباء|Électricité|Electrical work|u:تركيب لوحة كهربائية/Pose de tableau électrique/Electrical panel installation;u:تركيب مقبس/Pose de prise/Socket installation;u:تركيب إنارة/Pose d’éclairage/Light installation
wood hammer 3|النجارة|Menuiserie bois|Carpentry|u:باب خشبي/Porte en bois/Wooden door;u:خزانة على المقاس/Placard sur mesure/Fitted wardrobe;ml:مطبخ على المقاس/Cuisine sur mesure/Fitted kitchen
alu panels-top-left 5|الألمنيوم والزجاج|Aluminium et vitrerie|Aluminium and glass|u:نافذة ألمنيوم/Fenêtre en aluminium/Aluminium window;u:باب ألمنيوم/Porte en aluminium/Aluminium door;m2:واجهة زجاجية/Façade vitrée/Glass front
iron anvil 6|الحدادة واللحام|Ferronnerie et soudure|Metalwork and welding|u:باب حديدي/Porte en fer/Iron door;ml:درابزين/Garde-corps/Railing;h:أعمال اللحام/Travaux de soudure/Welding work
build brick-wall 3|البناء|Construction|Construction|m2:بناء جدار/Construction de mur/Wall building;m2:صب الخرسانة/Dalle en béton/Concrete slab;m2:تلبيس الجدران/Enduit des murs/Wall rendering
tile layout-grid 5|البلاط والرخام|Carrelage et marbre|Tiling and marble|m2:تركيب البلاط/Pose de carrelage/Floor tiling;m2:تركيب الرخام/Pose de marbre/Marble laying;ml:تركيب الحواف/Pose de plinthes/Skirting
gyps layers 1|الجبس والديكور|Plâtre et faux plafond|Plaster and ceilings|m2:سقف معلق/Faux plafond/Suspended ceiling;m2:جدار من الجبس/Cloison en plâtre/Plaster partition;ml:كورنيش/Corniche/Cornice
hvac air-vent 0|التكييف والتبريد|Climatisation|Air conditioning|u:تركيب مكيف/Pose de climatiseur/Air conditioner installation;u:صيانة مكيف/Entretien de climatiseur/Air conditioner service;u:تعبئة الغاز/Recharge de gaz/Gas refill
clean spray-can 5|التنظيف|Nettoyage|Cleaning|m2:تنظيف المكاتب/Nettoyage de bureaux/Office cleaning;u:تنظيف شقة/Nettoyage d’appartement/Apartment cleaning;m2:تنظيف الزجاج/Nettoyage de vitres/Window cleaning
garden trees 4|البستنة|Jardinage|Gardening|m2:صيانة حديقة/Entretien de jardin/Garden care;m2:زرع العشب/Pose de gazon/Lawn laying;u:تقليم الأشجار/Taille d’arbres/Tree pruning
cctv cctv 6|الكاميرات والمراقبة|Caméras et sécurité|Cameras and security|u:تركيب كاميرا/Pose de caméra/Camera installation;u:جهاز التسجيل/Enregistreur vidéo/Video recorder;ml:تمديد الأسلاك/Câblage/Cabling
solar sun 2|الطاقة الشمسية|Énergie solaire|Solar energy|u:تركيب لوح شمسي/Pose de panneau solaire/Solar panel installation;u:محوّل الطاقة/Onduleur/Inverter;u:دراسة المشروع/Étude du projet/Project study
decor lamp 1|التصميم الداخلي|Décoration intérieure|Interior design|u:تصميم غرفة/Conception d’une pièce/Room design;u:مخطط ثلاثي الأبعاد/Plan 3D/3D plan;d:متابعة التنفيذ/Suivi des travaux/Work supervision
archi drafting-compass 6|الهندسة المعمارية|Architecture|Architecture|m2:تصميم المخططات/Plans d’architecte/Architectural plans;u:ملف الرخصة/Dossier de permis/Permit file;mo:متابعة التنفيذ/Suivi de chantier/Site supervision
estate house 0|العقار|Immobilier|Real estate|u:عمولة وساطة/Commission d’agence/Agency fee;mo:إدارة عقار/Gestion locative/Property management;u:تقييم عقار/Estimation de bien/Property valuation
sofa sofa 3|الأثاث والمفروشات|Meubles|Furniture|u:أريكة/Canapé/Sofa;u:طاولة/Table/Table;u:توصيل وتركيب/Livraison et montage/Delivery and assembly
move truck 0|النقل والتوصيل|Transport et livraison|Transport and delivery|u:توصيل داخل المدينة/Livraison en ville/City delivery;u:نقل بين المدن/Transport interurbain/Intercity transport;u:نقل الأثاث/Déménagement/House move
rent car 4|تأجير السيارات|Location de voitures|Car rental|d:تأجير سيارة/Location de voiture/Car rental;d:سائق/Chauffeur/Driver;u:التوصيل إلى المطار/Transfert aéroport/Airport transfer
mech wrench 6|الميكانيك|Mécanique auto|Car repair|u:تغيير الزيت/Vidange/Oil change;u:إصلاح الفرامل/Réparation des freins/Brake repair;h:اليد العاملة/Main-d’œuvre/Labour
heavy forklift 2|الآليات والمعدات|Engins et matériel|Machinery and equipment|d:تأجير معدّة/Location d’engin/Machine rental;h:عمل بالمعدّة/Travail avec engin/Machine work;u:صيانة معدّة/Entretien d’engin/Machine service
web code-xml 1|المواقع والتطبيقات|Sites web et applications|Websites and apps|u:إنشاء موقع/Création de site web/Website creation;mo:صيانة شهرية/Maintenance mensuelle/Monthly maintenance;h:ساعة برمجة/Heure de développement/Development hour
pc laptop 0|صيانة الحاسوب والشبكات|Informatique|IT services|u:إصلاح حاسوب/Réparation d’ordinateur/Computer repair;u:تركيب شبكة/Installation réseau/Network installation;u:حاسوب محمول/Ordinateur portable/Laptop
phone smartphone 5|الهواتف وإصلاحها|Téléphonie|Phone repair|u:تغيير الشاشة/Changement d’écran/Screen replacement;u:تغيير البطارية/Changement de batterie/Battery replacement;u:هاتف/Téléphone/Phone
design pen-tool 1|التصميم الغرافيكي|Design graphique|Graphic design|u:تصميم شعار/Création de logo/Logo design;u:هوية بصرية/Identité visuelle/Brand identity;u:تصميم منشور/Visuel pour réseaux/Social media visual
print printer 6|الطباعة|Imprimerie|Printing|u:بطاقات العمل/Cartes de visite/Business cards;u:منشورات/Flyers/Flyers;m2:لافتة/Bâche imprimée/Printed banner
photo camera 3|التصوير|Photographie et vidéo|Photography and video|d:تصوير مناسبة/Reportage d’événement/Event photography;u:تصوير المنتجات/Photos de produits/Product photos;u:مونتاج فيديو/Montage vidéo/Video editing
ads megaphone 2|الإعلان والتسويق|Communication et marketing|Marketing|mo:إدارة الصفحات/Gestion des réseaux/Social media management;u:حملة إعلانية/Campagne publicitaire/Ad campaign;u:كتابة المحتوى/Rédaction de contenu/Content writing
event party-popper 1|تنظيم الحفلات|Événementiel|Events|u:تنظيم حفل/Organisation d’événement/Event organisation;u:تزيين القاعة/Décoration de salle/Venue decoration;h:مكبرات الصوت/Sonorisation/Sound system
cater utensils 3|الطبخ والتموين|Traiteur|Catering|u:وجبة للشخص/Repas par personne/Meal per person;u:استراحة قهوة/Pause café/Coffee break;d:خدمة المائدة/Service en salle/Table service
sweet croissant 2|المخبزة والحلويات|Boulangerie et pâtisserie|Bakery and pastry|u:كعكة/Gâteau/Cake;kg:حلويات/Pâtisseries/Pastries;u:خبز/Pain/Bread
cafe coffee 3|المقهى والمطعم|Café et restaurant|Café and restaurant|u:وجبة/Menu/Set meal;u:مشروب/Boisson/Drink;u:حجز جماعي/Réservation de groupe/Group booking
shop store 4|التجارة والبيع|Commerce|Retail|u:منتج/Produit/Product;u:توصيل/Livraison/Delivery;u:تغليف/Emballage/Packaging
whole package 0|البيع بالجملة|Vente en gros|Wholesale|u:كرتون/Carton/Box;u:منصة بضائع/Palette/Pallet;u:توصيل/Livraison/Delivery
ship ship 5|الاستيراد والتصدير|Import et export|Import and export|u:شحنة/Expédition/Shipment;u:تخليص جمركي/Dédouanement/Customs clearance;u:نقل بحري/Fret maritime/Sea freight
sew scissors 1|الأزياء والخياطة|Couture et mode|Fashion and tailoring|u:فستان على المقاس/Robe sur mesure/Made-to-measure dress;u:تعديل قطعة/Retouche/Alteration;u:بدلة/Costume/Suit
beauty sparkles 3|الحلاقة والتجميل|Coiffure et beauté|Hair and beauty|u:قص الشعر/Coupe de cheveux/Haircut;u:مكياج/Maquillage/Make-up;u:عناية بالوجه/Soin du visage/Facial care
health stethoscope 4|الصحة|Santé|Health|u:استشارة/Consultation/Consultation;u:حصة علاج/Séance de soin/Treatment session;u:زيارة منزلية/Visite à domicile/Home visit
sport dumbbell 2|الرياضة والتدريب|Sport et coaching|Sport and coaching|h:حصة تدريب/Séance de coaching/Coaching session;mo:اشتراك شهري/Abonnement mensuel/Monthly membership;u:برنامج تدريبي/Programme d’entraînement/Training plan
teach graduation-cap 0|التعليم والتدريب|Cours et formation|Teaching and training|h:درس خصوصي/Cours particulier/Private lesson;d:يوم تدريب/Journée de formation/Training day;mo:دروس شهرية/Cours mensuels/Monthly lessons
lang languages 5|الترجمة|Traduction|Translation|u:ترجمة صفحة/Traduction d’une page/Page translation;h:ترجمة فورية/Interprétation/Interpreting;u:مراجعة نص/Relecture/Proofreading
law scale 6|القانون|Conseil juridique|Legal services|h:استشارة قانونية/Consultation juridique/Legal advice;u:تحرير عقد/Rédaction de contrat/Contract drafting;u:متابعة ملف/Suivi de dossier/Case follow-up
count calculator 4|المحاسبة|Comptabilité|Accounting|mo:محاسبة شهرية/Comptabilité mensuelle/Monthly bookkeeping;u:إقرار ضريبي/Déclaration fiscale/Tax return;u:إنشاء شركة/Création d’entreprise/Company set-up
advise briefcase 1|الاستشارات|Conseil|Consulting|d:يوم استشارة/Journée de conseil/Consulting day;u:دراسة/Étude/Study;mo:متابعة شهرية/Accompagnement mensuel/Monthly support
trip plane 0|السفر والسياحة|Voyage et tourisme|Travel and tourism|u:رحلة منظمة/Circuit organisé/Guided tour;u:حجز فندق/Réservation d’hôtel/Hotel booking;d:مرشد سياحي/Guide touristique/Tour guide
farm tractor 4|الزراعة|Agriculture|Farming|kg:منتجات زراعية/Produits agricoles/Farm products;h:عمل بالجرار/Travail au tracteur/Tractor work;u:نظام الري/Système d’irrigation/Irrigation system
jewel gem 5|المجوهرات|Bijouterie|Jewellery|u:خاتم/Bague/Ring;u:إصلاح مجوهرات/Réparation de bijou/Jewellery repair;u:نقش/Gravure/Engraving
craft palette 3|الحرف اليدوية|Artisanat|Handicraft|u:قطعة يدوية/Pièce faite main/Handmade piece;m2:سجادة/Tapis/Rug;u:طلب خاص/Commande spéciale/Special order
org heart-handshake 1|جمعية أو تعاونية|Association ou coopérative|Association or cooperative|u:مساهمة/Contribution/Contribution;u:نشاط/Activité/Activity;d:ورشة/Atelier/Workshop
'''
U=dict(m2=['م²','m²','m²'],u=['وحدة','u','unit'],h=['ساعة','h','h'],d=['يوم','jour','day'],ml=['متر','ml','m'],mo=['شهر','mois','month'],kg=['كغ','kg','kg'])
def icon(n):
    s=open(os.path.join(SRC,n+'.svg'),encoding='utf8').read();s=re.sub(r'<!--.*?-->','',s,flags=re.S)
    s=re.search(r'<svg[^>]*>(.*)</svg>',s,re.S)[1];return re.sub(r'\s*/>','/>',re.sub(r'\s+',' ',s)).replace('> <','><').strip()
out=[];seen=set()
for r in D.strip().split('\n'):
    a,ar,fr,en,ls=r.split('|');i,n,c=a.split();assert i not in seen;seen.add(i)
    L=[[u]+x.split('/') for u,x in (p.split(':',1) for p in ls.split(';'))];assert len(L)==3 and all(len(x)==4 and x[0] in U for x in L),r
    out.append([i,int(c),icon(n),[ar,fr,en],L])
S={"paint": "صباغة صباغ سباغ نقاشة", "plumb": "بلومبي ترصيص مواسير", "elec": "تريسيان كهربائي", "wood": "نجار", "iron": "حداد سودور", "build": "مقاولات بناء بناي", "tile": "زليج زلايجي سيراميك كاشي", "gyps": "جبص جباس", "hvac": "كليماتيزور مكيفات", "clean": "نظافة", "garden": "جنان حدائق", "estate": "سمسار عقارات", "sofa": "أثاث صالونات", "rent": "كراء إيجار سيارات", "mech": "ميكانيكي كراج ورشة سيارات", "pc": "إعلاميات كمبيوتر حاسب", "phone": "جوالات بورطابلات موبايل", "shop": "بقالة محل حانوت", "whole": "جملة", "sew": "خياط ملابس", "beauty": "حلاق كوافير صالون", "teach": "تكوين تدريب مدرس", "count": "محاسب", "farm": "فلاحة زراعة", "craft": "تقليدية يدوية"}
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
js='// Professions: id, colour, icon, names (ar fr en), three usual lines (unit, ar fr en). Built by tools/trades.py. Icons: Lucide, ISC licence (easy/icons-license.txt)\nwindow.TRADE_U='+j(U)+';\nwindow.TRADES=[\n'+',\n'.join(j(x) for x in out)+'\n];\nwindow.TRADE_X='+j({k:icon(v) for k,v in dict(other='shapes',search='search',refresh='refresh-cw',up='image-up').items()})+';\n// other words people use for the same work, for the search only\nwindow.TRADE_S='+j(S)+';\n'
open(os.path.join(R,'easy/trades.js'),'w',encoding='utf8').write(js);print(len(out),'professions',len(js),'bytes')
