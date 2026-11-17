/* Alles aan elkaar knopen: wereld, stad, leven en camera; muis-aanwijzen met
   namen; de knoppen in de bovenbalk; en de tekenlus. */

(function (BJ) {
  'use strict';
  if (!window.THREE) return;

  const UITLEG = {
    // ----------------------------------------------------- Verboden Stad
    'Verboden Stad': 'Zijincheng: het paleis van de keizer, 961 bij 753 meter, met naar men zegt 9999 kamers. Wie er zonder toestemming binnenkwam, werd ter dood gebracht.',
    'Paleismuur': 'Tien meter hoge muur van gepleisterde baksteen, rood geverfd en met gele pannen afgedekt, rondom de Verboden Stad.',
    'Slotgracht': 'De Tongzi-gracht: 52 meter breed, rondom de Verboden Stad. Langs de oever staan treurwilgen.',
    'Hoektoren': 'Op elke hoek van de paleismuur een toren met negen balken, achttien zuilen en tweeënzeventig nokken: een raadsel van in elkaar grijpende daken.',
    'Brug': 'Stenen boogbrug over de slotgracht naar een paleispoort.',
    'Meridiaanpoort': 'Wumen, de hoofdingang in het zuiden. Vanaf de hoge U-vormige poort maakte de keizer de kalender voor het nieuwe jaar bekend en ontving hij legeraanvoerders na een overwinning.',
    'Gouden Waterrivier': 'Jinshui He: een gebogen kanaal met vijf marmeren bruggen. De middelste brug was alleen voor de keizer.',
    'Poort van de Opperste Harmonie': 'Taihemen, de grootste poort in de Verboden Stad, bewaakt door twee bronzen leeuwen.',
    'Bronzen leeuw': 'Een paar bronzen leeuwen: links het mannetje met een bal onder zijn poot (de macht over de wereld), rechts het vrouwtje met een welp.',
    'Zijpoort': 'Zijpoort naast de Poort van de Opperste Harmonie, voor ambtenaren van lagere rang.',
    'Galerij': 'Lange zuilengangen rond de hoven, met opslagplaatsen voor zijde, porselein, kleding en thee.',
    'Torenpaviljoen': 'Twee verdiepingen hoog paviljoen halverwege de galerij, symmetrisch aan beide kanten van het hof.',
    'Drievoudig terras': 'Het terras van wit marmer in drie lagen waarop de drie grote hallen staan, met 1142 drakenkoppen die regenwater spuwen.',
    'Hal van de Opperste Harmonie': 'Taihedian, de grootste houten hal van China, waar de drakentroon stond. Hier werd een keizer gekroond, trouwde hij en vierde hij nieuwjaar. Het dubbele schilddak mocht alleen de keizer hebben.',
    'Hal van de Centrale Harmonie': 'Zhonghedian: hier rustte de keizer en las hij zijn toespraken door voor een plechtigheid in de grote hal ernaast.',
    'Hal van de Bewaarde Harmonie': 'Baohedian: hier werden de hoogste keizerlijke examens afgenomen en gaf de keizer banketten.',
    'Poort van de Hemelse Zuiverheid': 'Qianqingmen, de grens tussen het Buitenhof (bestuur) en het Binnenhof (het woonpaleis).',
    'Binnenhof': 'Het woongedeelte van de keizer, de keizerin en de concubines. Mannen kwamen er niet in, behalve de keizer en de eunuchen.',
    'Paleis van de Hemelse Zuiverheid': 'Qianqinggong: lang het slaappaleis van de keizer. Achter het bord boven de troon lag het geheime testament met de naam van de opvolger.',
    'Hal van de Vereniging': 'Jiaotaidian: hier werden de keizerlijke zegels bewaard.',
    'Paleis van de Aardse Rust': 'Kunninggong: het paleis van de keizerin, en onder de Qing ook de plek voor sjamanistische offers en de huwelijksnacht van de keizer.',
    'Zijhal': 'Bijgebouw langs het hof, voor kantoren en bedienden.',
    'Keizerlijke tuin': 'Yuhuayuan: rotstuinen van grillige stenen, oude cipressen en paviljoens, achter in het paleis.',
    'Tuinpaviljoen': 'Paviljoen in de keizerlijke tuin, om te zitten, te lezen of naar de seizoenen te kijken.',
    'Hal van de Keizerlijke Rust': 'Qin\'andian: een taoïstische hal midden in de keizerlijke tuin.',
    'Poort van de Goddelijke Kracht': 'Shenwumen, de noordpoort van de Verboden Stad. Vanaf de toren werden de uren geslagen met trommel en klok.',
    'Oostelijke Bloemenpoort': 'Donghuamen, de oostpoort van de Verboden Stad.',
    'Westelijke Bloemenpoort': 'Xihuamen, de westpoort van de Verboden Stad.',
    'Een van de zes oostelijke paleizen': 'Een van de zes ommuurde paleizen in het oosten van het Binnenhof, waar de keizerlijke concubines woonden.',
    'Een van de zes westelijke paleizen': 'Een van de zes ommuurde paleizen in het westen van het Binnenhof, waar de keizerlijke concubines woonden.',
    'Hal van de Voorouderverering': 'Fengxiandian: hier vereerde de keizerlijke familie haar voorouders.',
    'Paleis van de Barmhartige Rust': 'Cininggong: het paleis van de keizerin-weduwe, de moeder van de keizer.',
    'Hal van de Geestelijke Vorming': 'Yangxindian: sinds keizer Yongzheng de werk- en slaapkamer van de keizer.',
    'Hal van de Literaire Glorie': 'Wenhuadian: hier hield de keizer lezingen over de klassieken. Ernaast lag de grote bibliotheek.',
    'Hal van de Militaire Moed': 'Wuyingdian: drukkerij en werkplaats van het hof, waar keizerlijke boeken werden gedrukt.',
    'Jingshan': 'De Kolenheuvel: kunstmatig opgeworpen met de aarde uit de slotgracht, als schild tegen de noordenwind en de kwade geesten. De hoogste plek van de stad.',
    'Paviljoen van de Eeuwige Lente': 'Wanchunting, op de top van de Jingshan, met uitzicht over de hele Verboden Stad. Op de hellingen nog vier paviljoens.',
    'Hal van de Keizerlijke Portretten': 'Shouhuangdian, waar portretten van overleden keizers werden bewaard.',
    // ----------------------------------------------------- Keizerlijke Stad
    'Muur van de Keizerlijke Stad': 'De rode muur rond de Keizerlijke Stad, met daarbinnen paleizen, tempels, werkplaatsen, opslag en de woningen van hofpersoneel.',
    'Poort van de Hemelse Vrede': 'Tiananmen, de zuidpoort van de Keizerlijke Stad. Hier werden keizerlijke edicten aan een gouden phoenix naar beneden gelaten en aan het volk voorgelezen.',
    'Plein voor de Tiananmen': 'Het T-vormige plein, toen afgesloten en alleen voor de keizer en zijn ambtenaren.',
    'Buitenste Gouden Waterrivier': 'Het kanaal voor de Tiananmen met vijf marmeren bruggen.',
    'Huabiao': 'Gebeeldhouwde marmeren zuilen met een draak en wolken, met bovenop een fabeldier dat naar het paleis kijkt.',
    'Muur van het T-plein': 'Rode muur die het plein voor de Tiananmen afsloot van de stad.',
    'Galerij van Duizend Stappen': 'Qianbulang: twee lange galerijen langs het T-plein, met kantoren van de ministeries.',
    'Westelijke Chang\'an-poort': 'Chang\'an Youmen: poort aan het eind van het T-plein. Wie geslaagd was voor het hoogste examen, liep hierdoor naar buiten.',
    'Oostelijke Chang\'an-poort': 'Chang\'an Zuomen: poort aan het eind van het T-plein. Hier werden de namen van geslaagde kandidaten opgehangen.',
    'Poort van de Grote Qing': 'Daqingmen, de zuidpunt van het T-plein. Onder elke dynastie kreeg de poort een nieuwe naam.',
    'Poort van de Juistheid': 'Duanmen: de poort tussen de Tiananmen en de Meridiaanpoort, gelijk gebouwd aan de Tiananmen.',
    'Voorplein': 'Het lange voorplein tussen de Tiananmen en de Meridiaanpoort.',
    'Keizerlijke Voorouderstempel': 'Taimiao: hier stonden de gedenkplaten van de keizerlijke voorouders. De keizer offerde er bij elk seizoen. Rondom een bos van eeuwenoude cipressen.',
    'Altaar van Aarde en Graan': 'Shejitan: een vierkant altaar met aarde in vijf kleuren, geel in het midden, groen oost, rood zuid, wit west en zwart noord, uit alle delen van het rijk.',
    'Hal van de Verering': 'Hal waar de keizer zich voorbereidde op het offer aan aarde en graan.',
    'Beihai': 'Het Noordelijke Meer: een keizerlijke parktuin met het Jade-eiland in het midden.',
    'Zhonghai': 'Het Middelste Meer, met paleizen en paviljoens langs de oever.',
    'Nanhai': 'Het Zuidelijke Meer met het eilandje Yingtai, waar keizer Kangxi graag verbleef.',
    'Shichahai': 'De Meren van de Tien Tempels buiten de Keizerlijke Stad: een levendige wijk met wilgen, theehuizen en tuinen van prinsen.',
    'Jade-eiland': 'Qionghua: een eiland van rotsen en dennen in de Beihai, met de Witte Dagoba op de top.',
    'Witte Dagoba': 'Een Tibetaanse stoepa van 36 meter, gebouwd in 1651 bij het bezoek van de Dalai Lama aan Beijing.',
    'Tempel van de Eeuwige Rust': 'Yong\'ansi: boeddhistische tempel op de zuidhelling van het Jade-eiland.',
    'Marmeren brug': 'Witmarmeren boogbrug over het water van de keizerlijke meren.',
    'Ronde Stad': 'Tuancheng: een rond ommuurd terras aan de Beihai, met een hal waarin een Boeddha van wit jade staat.',
    'Vijf Drakenpaviljoens': 'Vijf paviljoens op het water, met elkaar verbonden door bruggetjes, om te vissen en naar het vuurwerk te kijken.',
    'Yingtai': 'Het Eiland van de Zee-Onsterfelijken in de Nanhai.',
    'Paleis aan het Meer': 'Paleis aan de oever van de keizerlijke meren, voor zomerse banketten en audiënties.',
    'Poort van de Aardse Vrede': 'Di\'anmen, de noordpoort van de Keizerlijke Stad.',
    'Oostelijke Vredespoort': 'Dong\'anmen, de oostpoort van de Keizerlijke Stad.',
    'Westelijke Vredespoort': 'Xi\'anmen, de westpoort van de Keizerlijke Stad.',
    'Zilveren Baarbrug': 'Yindingqiao: brug tussen de Qianhai en de Houhai, met het beste uitzicht op de Westelijke Heuvels.',
    // ----------------------------------------------------------- de stad
    'Straat': 'Lanen en hutongs van aangestampte aarde: stoffig in de droge lente, modderig in de zomerregen.',
    'Stadsmuur van de Binnenstad': 'Vijftien meter hoog en twintig meter breed aan de voet, met kantelen en elke honderd meter een bastion. Hier woonden onder de Qing de Mantsjoes van de Acht Vaandels.',
    'Stadsgracht': 'De gracht rond de stad, gevoed door de bronnen in de Westelijke Heuvels.',
    'Stadsmuur van de Buitenstad': 'De lagere muur rond de Buitenstad, gebouwd in 1553 om de voorsteden in het zuiden te beschermen.',
    'Stadspoort': 'Stadspoort met een poorttoren op de muur, een voorburcht en een pijltoren met rijen schietgaten.',
    'Hoektoren van de stadsmuur': 'Een zware pijltoren op de hoek van de stadsmuur, met 144 schietgaten.',
    'Qianmen (Zhengyangmen)': 'De Poort van de Middagzon, de grootste poort van de stad, op de keizerlijke as. De middelste doorgang ging alleen open voor de keizer.',
    'Deshengmen': 'De Poort van de Deugdzame Overwinning: hierdoor trok het leger uit en keerde het terug.',
    'Andingmen': 'De Poort van de Vrede: hierdoor werd het afval van de stad naar buiten gebracht.',
    'Xuanwumen': 'Hier gingen de wagens met veroordeelden naar de executieplaats in de Buitenstad.',
    'Chongwenmen': 'De poort voor de wijn: hier werd belasting geheven op alles wat de stad binnenkwam.',
    'Fuchengmen': 'Door deze poort kwamen de kamelen met steenkool uit de Westelijke Heuvels.',
    'Xizhimen': 'De poort voor het water: elke ochtend reden hier de waterwagens van de Jadebron naar het paleis.',
    'Chaoyangmen': 'De poort voor het graan dat over het Grote Kanaal uit het zuiden kwam.',
    'Dongzhimen': 'De poort voor hout en bakstenen.',
    'Yongdingmen': 'De Poort van de Eeuwige Rust, de zuidpoort van de Buitenstad en het begin van de keizerlijke as.',
    'You\'anmen': 'Zuidwestelijke poort van de Buitenstad.',
    'Zuo\'anmen': 'Zuidoostelijke poort van de Buitenstad.',
    'Guang\'anmen': 'De westpoort van de Buitenstad, voor reizigers uit het zuidwesten.',
    'Guangqumen': 'De oostpoort van de Buitenstad.',
    'Trommeltoren': 'Gulou: \'s avonds sloegen hier de trommels om de stadspoorten te laten sluiten en de nachtwakes aan te kondigen.',
    'Klokkentoren': 'Zhonglou: een bronzen klok van 63 ton gaf de tijd aan; je hoorde hem in de hele stad.',
    'Oude Sterrenwacht': 'Op de stadsmuur: bronzen instrumenten, deels ontworpen door Vlaamse jezuïet Ferdinand Verbiest, om de kalender te berekenen.',
    'Miaoying-tempel': 'Boeddhistische tempel in het westen van de Binnenstad.',
    'Witte Dagoba van Miaoying': 'De oudste dagoba van Beijing, in 1279 gebouwd door een Nepalese architect in opdracht van Koeblai Khan.',
    'Zuidkerk (Nantang)': 'De katholieke kerk van de jezuïeten bij de Xuanwumen, in 1776 herbouwd in Europese barokstijl.',
    'Lamatempel (Yonghegong)': 'Ooit het paleis van prins Yinzhen, later keizer Yongzheng; daarna een Tibetaans-boeddhistisch klooster.',
    'Confuciustempel': 'Hier werd Confucius vereerd. Ernaast lag de keizerlijke academie, de Guozijian.',
    'Prinsenpaleis': 'Wangfu: het ommuurde paleis van een prins, met groene pannen. Alleen de keizer mocht geel.',
    'Tempel': 'Een boeddhistische of taoïstische tempel met een klok- en een trommeltoren, hallen achter elkaar en oude cipressen.',
    'Pailou': 'Een erepoort van hout en pannen over de straat.',
    'Pailou van Xisi': 'Xisi: de vier erepoorten in het westen, op elk van de vier straten van het kruispunt één.',
    'Pailou van Dongsi': 'Dongsi: de vier erepoorten in het oosten, op elk van de vier straten van het kruispunt één.',
    'Pailou van Xidan': 'Xidan: de enkele erepoort in het westen.',
    'Pailou van Dongdan': 'Dongdan: de enkele erepoort in het oosten.',
    'Pailou van de Qianmen-straat': 'De houten erepoort over de Qianmen-straat, de drukste winkelstraat van de stad.',
    'Siheyuan': 'Een huis met vier vleugels rond een binnenplaats. Het hoofdhuis in het noorden is voor de ouders, de zijvleugels voor de kinderen. De poort zit in de zuidoosthoek, zodat geesten niet rechtdoor kunnen.',
    'Siheyuan met twee hoven': 'Een rijker huis: achter de hangende-bloemenpoort ligt een tweede binnenplaats, voor de familie.',
    'Winkel': 'Winkel aan een laan, met een uithangbord en lantaarns. Boven woonde de winkelier.',
    'Groentetuin': 'Moestuin tussen de huizen, met kool, prei en uien.',
    'Marktkraam': 'Kraam met fruit, groente, speelgoed en snacks.',
    'Huai': 'De Chinese honingboom (sophora): in bijna elke hutong en op veel binnenplaatsen.',
    'Treurwilg': 'Treurwilg langs het water van de grachten en de meren.',
    'Cipres': 'Oosterse levensboom: de oude, donkere bomen van de tempels.',
    'Den': 'Den met een platte, gelaagde kruin.',
    'Akker': 'Groenteakker binnen de muren van de Buitenstad.',
    'Boerderij': 'Boerderij in de voorsteden buiten de poorten.',
    'Altaar van de Aarde': 'Ditan: een vierkant altaar omringd door water, waar de keizer bij de zomerzonnewende aan de aarde offerde.',
    'Vlakte en bergen': 'De Noord-Chinese vlakte met akkers van tarwe, gierst en sorghum; in het westen de Westelijke Heuvels en in het noorden de Yanshan.',
    // -------------------------------------------------- de altaarparken
    'Muur van de Tempel van de Hemel': 'De muur van het park: rond in het noorden en vierkant in het zuiden, want de hemel is rond en de aarde vierkant.',
    'Hal van het Gebed voor Goede Oogsten': 'Qiniandian: een ronde hal van hout zonder één spijker, op drie ringen van marmer, met drie blauwe daken. Hier bad de keizer elk voorjaar om een goede oogst.',
    'Keizerlijk Gewelf van de Hemel': 'Huangqiongyu, binnen de Echomuur. Fluister je tegen de muur, dan hoort iemand aan de overkant je.',
    'Ronde Heuvelaltaar': 'Yuanqiu: een open altaar van drie ringen, waar de keizer bij de winterzonnewende aan de hemel offerde. Alles is gebouwd in veelvouden van negen.',
    'Paleis van Onthouding': 'Zhaigong: hier vastte de keizer drie dagen voor het grote offer aan de hemel.',
    'Tempel van de Landbouw': 'Xiannongtan: elk voorjaar ploegde de keizer hier zelf de eerste voren op zijn eigen akker, als voorbeeld voor het hele land.',
    'Hal van het Jaargetijde': 'Hallen in de Tempel van de Landbouw voor de geesten van het jaar, de maanden en de oogst.',
    'Kameel': 'Tweebultige kameel uit Mongolië, met steenkool of handelswaar.'
  };

  const canvas = BJ.$('#scene');
  const laden = BJ.$('#loader');

  function uitleg(naam) {
    if (UITLEG[naam]) return UITLEG[naam];
    for (const k in UITLEG) if (naam.indexOf(k) === 0) return UITLEG[k];
    return '';
  }

  function bouw() {
    BJ.maakMaterialen();
    const wereld = BJ.World.init(canvas);
    const stad = new THREE.Group();
    wereld.scene.add(stad);

    BJ.maakSeries();
    BJ.bouwPaleis(stad, wereld);
    BJ.bouwKeizerstad(stad, wereld);
    BJ.bouwTempels(stad, wereld);
    BJ.bouwStad(stad, wereld);
    const leven = BJ.maakLeven();
    BJ.bouwSeries(stad);

    const controls = BJ.maakControls(canvas, wereld.camera);
    BJ.wereld = wereld;
    BJ.controls = controls;

    // --------------------------------------------------------- aanwijzen
    const straal = new THREE.Raycaster();
    const grond = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const info = BJ.$('#info');
    const infoNaam = BJ.$('#info-naam');
    const infoTekst = BJ.$('#info-tekst');
    let vast = null;

    function raak(punt) {
      straal.setFromCamera(punt, wereld.camera);
      const hits = straal.intersectObjects(BJ.pickbaar, false);
      for (const h of hits) {
        const o = h.object;
        const naam = o.userData.namen && h.instanceId != null ? o.userData.namen[h.instanceId] : o.userData.naam;
        if (naam) return { naam, punt: h.point };
      }
      const p = new THREE.Vector3();
      return straal.ray.intersectPlane(grond, p) ? { naam: null, punt: p } : null;
    }

    function toon(naam) {
      if (!naam) {
        info.hidden = true;
        return;
      }
      info.hidden = false;
      infoNaam.textContent = naam;
      infoTekst.textContent = uitleg(naam);
    }

    let zweefKlaar = 0, zweefPunt = null;
    controls.opZweef = function (p) { zweefPunt = p; };
    function zweef(nu) {
      if (!zweefPunt || nu < zweefKlaar || vast) return;
      zweefKlaar = nu + 90;
      const h = raak(zweefPunt);
      zweefPunt = null;
      toon(h && h.naam);
    }

    function draaipunt(p) {
      const h = raak(p);
      if (!h) return;
      controls.zetAnker(h.punt);
      vast = h.naam;
      toon(h.naam);
      BJ.$('#info-los').hidden = !h.naam;
    }
    controls.opKlik = draaipunt;
    controls.opDraaipunt = draaipunt;

    function loslaten() {
      vast = null;
      toon(null);
      controls.naarHuis();
    }
    BJ.$('#info-los').addEventListener('click', loslaten);
    window.addEventListener('keydown', function (e) {
      if (BJ.inVeld(e)) return;
      if (e.key === 'Escape') loslaten();
      if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('kaal');
    });

    // ---------------------------------------------------------- bovenbalk
    const schuif = BJ.$('#tijd');
    const tijdLabel = BJ.$('#tijd-lbl');
    let uur = 15.5, cyclus = false;
    function zetUur(u) {
      uur = (u + 24) % 24;
      schuif.value = uur;
      const h = Math.floor(uur), m = Math.floor((uur - h) * 60);
      tijdLabel.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
      wereld.zetTijd(uur);
    }
    schuif.addEventListener('input', function () { zetUur(parseFloat(schuif.value)); });
    zetUur(uur);

    // #cam=theta,phi,afstand,x,y,z[,uur] zet een vast standpunt (handig voor screenshots)
    const cam = /cam=([-\d.,]+)/.exec(location.hash);
    if (cam) {
      const v = cam[1].split(',').map(Number);
      controls.theta = controls.doelTheta = v[0];
      controls.phi = controls.doelPhi = v[1];
      controls.afstand = controls.doelAfstand = v[2];
      if (v.length >= 6) { controls.anker.set(v[3], v[4], v[5]); controls.doelAnker.copy(controls.anker); }
      if (v.length >= 7) zetUur(v[6]);
      controls.autoDraai = false;
    }

    function knop(id, aan, fn) {
      const b = BJ.$(id);
      b.classList.toggle('on', aan);
      b.setAttribute('aria-pressed', String(aan));
      b.addEventListener('click', function () {
        aan = !aan;
        b.classList.toggle('on', aan);
        b.setAttribute('aria-pressed', String(aan));
        fn(aan);
      });
    }
    knop('#btn-cyclus', false, function (v) { cyclus = v; });
    knop('#btn-draai', controls.autoDraai, function (v) { controls.autoDraai = v; });
    knop('#btn-rand', true, function (v) { controls.randScroll = v; });

    const hulp = BJ.$('#help');
    BJ.$('#btn-help').addEventListener('click', function () { hulp.hidden = false; });
    BJ.$('#help-close').addEventListener('click', function () { hulp.hidden = true; });
    hulp.addEventListener('click', function (e) { if (e.target === hulp) hulp.hidden = true; });

    // --------------------------------------------------------------- lus
    let vorige = performance.now();
    function frame(nu) {
      const dt = Math.min(0.05, (nu - vorige) / 1000);
      vorige = nu;
      const t = nu / 1000;
      if (cyclus) zetUur(uur + dt * 0.2);        // een dag in twee minuten
      BJ.wind.uTijd.value = t;
      controls.update(dt);
      leven.update(BJ.bewegingBeperkt ? dt * 0.5 : dt, t);
      wereld.update(dt, controls.anker);
      zweef(nu);
      wereld.render();
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(function (t) {
      vorige = t;
      frame(t);
      laden.classList.add('weg');
      setTimeout(function () { laden.hidden = true; }, 700);
    });
  }

  // eerst het laadscherm laten tekenen, dan pas de stad opbouwen
  requestAnimationFrame(function () {
    setTimeout(function () {
      try {
        bouw();
      } catch (e) {
        laden.innerHTML = '<p><b>Er ging iets mis bij het bouwen van de stad.</b><br>' + String(e && e.message || e) + '</p>';
        throw e;
      }
    }, 30);
  });
})(window.BJ);
