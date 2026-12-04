/* ابوجبل سات - بوصلة الأقمار. ملف واحد، بدون أي طلب شبكة. يعرّف window.AJS_COMPASS={render}.
   يشمل: حسابات Az/El/Skew، انحراف WMM2025، 35 قمر، الواجهة والـCSS. */
(function(){
'use strict';
var PRIV={};
(function(){var self=PRIV;
/* satfinder.js - حسابات توجيه الطبق. بدون مكتبات. يعمل في المتصفح و Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SatFinder = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RE = 6378.137, RS = 42164.17, R = RE / RS;
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function norm180(x) { x = norm360(x); return x > 180 ? x - 360 : x; }

  // lat: شمال +، lon: شرق +. satLon: شرق +، غرب -.
  // الأرض كروية، القمر على خط الاستواء.
  function calc(lat, lon, satLon, decl) {
    var phi = lat * D2R, d = norm180(satLon - lon) * D2R;
    var cg = Math.cos(phi) * Math.cos(d);          // cos(gamma) زاوية مركزية
    var sg = Math.sqrt(1 - cg * cg);
    var el = Math.atan2(cg - R, sg) * R2D;
    var az = norm360(Math.atan2(Math.sin(d), -Math.sin(phi) * Math.cos(d)) * R2D);
    // Skew: موجب = في اتجاه عقارب الساعة بالنظر من خلف الطبق نحو القمر
    var t = Math.tan(phi), sk;
    if (Math.abs(t) < 1e-9) sk = 0; // على خط الاستواء
    else sk = Math.atan(Math.sin(-d) / t) * R2D;
    // علامة الميل: القمر غرب الموقع (d<0) في نصف الكرة الشمالي => موجب
    var visible = el > 0;
    var res = { azimuth: az, elevation: el, skew: sk, visible: visible,
      distance_km: Math.sqrt(RE*RE + RS*RS - 2*RE*RS*cg) };
    if (typeof decl === 'number') res.azimuth_magnetic = norm360(az - decl);
    return res;
  }
  // اتجاه الجهاز الحقيقي من قراءة مغناطيسية: true = magnetic + declination (شرق +)
  function trueHeading(magHeading, decl) { return norm360(magHeading + (decl || 0)); }
  // الاتجاه من alpha/beta/gamma (مثال W3C) مع تعويض الميل
  function headingFromEuler(alpha, beta, gamma) {
    var a = alpha * D2R, b = beta * D2R, g = gamma * D2R;
    var cA = Math.cos(a), sA = Math.sin(a), sB = Math.sin(b), cG = Math.cos(g), sG = Math.sin(g);
    var rA = -cA * sG - sA * sB * cG, rB = -sA * sG + cA * sB * cG;
    return norm360(Math.atan2(rA, rB) * R2D);
  }
  // فرق الزاوية: موجب = لف يمين
  function turnTo(target, heading) { return norm180(target - heading); }
  // تنعيم دائري
  function smooth(prev, next, k) { if (prev == null) return next; return norm360(prev + k * norm180(next - prev)); }

  var CITIES = [
    ['القاهرة','Cairo',30.0444,31.2357],['الجيزة','Giza',30.0131,31.2089],['الإسكندرية','Alexandria',31.2001,29.9187],
    ['المنيا','Minya',28.1099,30.7503],['أسيوط','Asyut',27.1783,31.1859],['سوهاج','Sohag',26.5569,31.6948],
    ['قنا','Qena',26.1551,32.7160],['الأقصر','Luxor',25.6872,32.6396],['أسوان','Aswan',24.0889,32.8998],
    ['طنطا','Tanta',30.7865,31.0004],['المنصورة','Mansoura',31.0409,31.3785],['الزقازيق','Zagazig',30.5877,31.5020],
    ['الإسماعيلية','Ismailia',30.5965,32.2715],['بورسعيد','Port Said',31.2653,32.3019],['الغردقة','Hurghada',27.2579,33.8116],
    ['شرم الشيخ','Sharm El Sheikh',27.9158,34.3300],['الرياض','Riyadh',24.7136,46.6753],['جدة','Jeddah',21.4858,39.1925],
    ['الدمام','Dammam',26.4207,50.0888],['دبي','Dubai',25.2048,55.2708],['أبوظبي','Abu Dhabi',24.4539,54.3773],
    ['الدوحة','Doha',25.2854,51.5310],['الكويت','Kuwait City',29.3759,47.9774],['المنامة','Manama',26.2285,50.5860],
    ['مسقط','Muscat',23.5880,58.3829]
  ].map(function (c) { return { ar: c[0], en: c[1], lat: c[2], lon: c[3] }; });

  return { RE: RE, RS: RS, calc: calc, trueHeading: trueHeading, headingFromEuler: headingFromEuler,
    turnTo: turnTo, smooth: smooth, norm360: norm360, norm180: norm180, CITIES: CITIES };
});

})();
(function(){var self=PRIV;
/* declination.js - الانحراف المغناطيسي من نموذج WMM2025 (NOAA/NCEI). صالح 2025.0-2030.0.
   المعاملات من WMM2025 COF (نفس القيم في نسختين مستقلتين على GitHub، 90 صف). حساب مباشر، بدون جدول ولا إنترنت. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.SatFinder = root.SatFinder || {}; root.SatFinder.declination = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var EPOCH = 2025.0, COF = [[1,0,-29351.8,0.0,12.0,0.0],[1,1,-1410.8,4545.4,9.7,-21.5],[2,0,-2556.6,0.0,-11.6,0.0],[2,1,2951.1,-3133.6,-5.2,-27.7],[2,2,1649.3,-815.1,-8.0,-12.1],[3,0,1361.0,0.0,-1.3,0.0],[3,1,-2404.1,-56.6,-4.2,4.0],[3,2,1243.8,237.5,0.4,-0.3],[3,3,453.6,-549.5,-15.6,-4.1],[4,0,895.0,0.0,-1.6,0.0],[4,1,799.5,278.6,-2.4,-1.1],[4,2,55.7,-133.9,-6.0,4.1],[4,3,-281.1,212.0,5.6,1.6],[4,4,12.1,-375.6,-7.0,-4.4],[5,0,-233.2,0.0,0.6,0.0],[5,1,368.9,45.4,1.4,-0.5],[5,2,187.2,220.2,0.0,2.2],[5,3,-138.7,-122.9,0.6,0.4],[5,4,-142.0,43.0,2.2,1.7],[5,5,20.9,106.1,0.9,1.9],[6,0,64.4,0.0,-0.2,0.0],[6,1,63.8,-18.4,-0.4,0.3],[6,2,76.9,16.8,0.9,-1.6],[6,3,-115.7,48.8,1.2,-0.4],[6,4,-40.9,-59.8,-0.9,0.9],[6,5,14.9,10.9,0.3,0.7],[6,6,-60.7,72.7,0.9,0.9],[7,0,79.5,0.0,-0.0,0.0],[7,1,-77.0,-48.9,-0.1,0.6],[7,2,-8.8,-14.4,-0.1,0.5],[7,3,59.3,-1.0,0.5,-0.8],[7,4,15.8,23.4,-0.1,0.0],[7,5,2.5,-7.4,-0.8,-1.0],[7,6,-11.1,-25.1,-0.8,0.6],[7,7,14.2,-2.3,0.8,-0.2],[8,0,23.2,0.0,-0.1,0.0],[8,1,10.8,7.1,0.2,-0.2],[8,2,-17.5,-12.6,0.0,0.5],[8,3,2.0,11.4,0.5,-0.4],[8,4,-21.7,-9.7,-0.1,0.4],[8,5,16.9,12.7,0.3,-0.5],[8,6,15.0,0.7,0.2,-0.6],[8,7,-16.8,-5.2,-0.0,0.3],[8,8,0.9,3.9,0.2,0.2],[9,0,4.6,0.0,-0.0,0.0],[9,1,7.8,-24.8,-0.1,-0.3],[9,2,3.0,12.2,0.1,0.3],[9,3,-0.2,8.3,0.3,-0.3],[9,4,-2.5,-3.3,-0.3,0.3],[9,5,-13.1,-5.2,0.0,0.2],[9,6,2.4,7.2,0.3,-0.1],[9,7,8.6,-0.6,-0.1,-0.2],[9,8,-8.7,0.8,0.1,0.4],[9,9,-12.9,10.0,-0.1,0.1],[10,0,-1.3,0.0,0.1,0.0],[10,1,-6.4,3.3,0.0,0.0],[10,2,0.2,0.0,0.1,-0.0],[10,3,2.0,2.4,0.1,-0.2],[10,4,-1.0,5.3,-0.0,0.1],[10,5,-0.6,-9.1,-0.3,-0.1],[10,6,-0.9,0.4,0.0,0.1],[10,7,1.5,-4.2,-0.1,0.0],[10,8,0.9,-3.8,-0.1,-0.1],[10,9,-2.7,0.9,-0.0,0.2],[10,10,-3.9,-9.1,-0.0,-0.0],[11,0,2.9,0.0,0.0,0.0],[11,1,-1.5,0.0,-0.0,-0.0],[11,2,-2.5,2.9,0.0,0.1],[11,3,2.4,-0.6,0.0,-0.0],[11,4,-0.6,0.2,0.0,0.1],[11,5,-0.1,0.5,-0.1,-0.0],[11,6,-0.6,-0.3,0.0,-0.0],[11,7,-0.1,-1.2,-0.0,0.1],[11,8,1.1,-1.7,-0.1,-0.0],[11,9,-1.0,-2.9,-0.1,0.0],[11,10,-0.2,-1.8,-0.1,0.0],[11,11,2.6,-2.3,-0.1,0.0],[12,0,-2.0,0.0,0.0,0.0],[12,1,-0.2,-1.3,0.0,-0.0],[12,2,0.3,0.7,-0.0,0.0],[12,3,1.2,1.0,-0.0,-0.1],[12,4,-1.3,-1.4,-0.0,0.1],[12,5,0.6,-0.0,-0.0,-0.0],[12,6,0.6,0.6,0.1,-0.0],[12,7,0.5,-0.1,-0.0,-0.0],[12,8,-0.1,0.8,0.0,0.0],[12,9,-0.4,0.1,0.0,-0.0],[12,10,-0.2,-1.0,-0.1,-0.0],[12,11,-1.3,0.1,-0.0,0.0],[12,12,-0.7,0.2,-0.1,-0.1]];
  var A = 6378.137, F = 1 / 298.257223563, E2 = F * (2 - F), RE = 6371.2, N = 12, d2r = Math.PI / 180;
  function decYear(date) {
    var y = date.getUTCFullYear(), s = Date.UTC(y, 0, 1), e = Date.UTC(y + 1, 0, 1);
    return y + (date.getTime() - s) / (e - s);
  }
  // lat/lon بالدرجات (جيوديسي، ارتفاع 0). الناتج: انحراف بالدرجات، شرق +.
  function declination(lat, lon, date) {
    var t = decYear(date || new Date()); t = Math.max(EPOCH, Math.min(2030, t)); var dt = t - EPOCH;
    var phi = lat * d2r, lam = lon * d2r, sp = Math.sin(phi), cp = Math.cos(phi);
    var Rc = A / Math.sqrt(1 - E2 * sp * sp), p = Rc * cp, z = Rc * (1 - E2) * sp;
    var r = Math.sqrt(p * p + z * z), phiP = Math.asin(z / r);
    var x = Math.sin(phiP), s = Math.cos(phiP); // x=cos(colat), s=sin(colat)
    var P = [], dP = [], n, m;
    for (n = 0; n <= N; n++) { P[n] = []; dP[n] = []; }
    P[0][0] = 1; dP[0][0] = 0;
    for (n = 1; n <= N; n++) for (m = 0; m <= n; m++) {
      if (n === m) {
        if (n === 1) { P[1][1] = s; dP[1][1] = x; }
        else { var k = Math.sqrt((2 * n - 1) / (2 * n)); P[n][n] = k * s * P[n - 1][n - 1]; dP[n][n] = k * (s * dP[n - 1][n - 1] + x * P[n - 1][n - 1]); }
      } else {
        var den = Math.sqrt(n * n - m * m), c1 = (2 * n - 1) / den;
        var c2 = n - 1 >= m + 0 && n - 2 >= m ? Math.sqrt(((n - 1) * (n - 1) - m * m) / (n * n - m * m)) : 0;
        var p2 = n - 2 >= m ? P[n - 2][m] : 0, d2 = n - 2 >= m ? dP[n - 2][m] : 0;
        P[n][m] = c1 * x * P[n - 1][m] - c2 * p2;
        dP[n][m] = c1 * (x * dP[n - 1][m] - s * P[n - 1][m]) - c2 * d2;
      }
    }
    var G = [], H = [];
    for (n = 0; n <= N; n++) { G[n] = []; H[n] = []; }
    COF.forEach(function (c) { G[c[0]][c[1]] = c[2] + c[4] * dt; H[c[0]][c[1]] = c[3] + c[5] * dt; });
    var Xp = 0, Y = 0, Br = 0, rat = RE / r, pw = rat * rat;
    for (n = 1; n <= N; n++) {
      pw *= rat;
      for (m = 0; m <= n; m++) {
        var cm = Math.cos(m * lam), sm = Math.sin(m * lam), gh = G[n][m] * cm + H[n][m] * sm;
        Br += pw * (n + 1) * gh * P[n][m];
        Xp += pw * gh * dP[n][m];
        Y += pw * m * (G[n][m] * sm - H[n][m] * cm) * P[n][m] / s;
      }
    }
    var psi = phiP - phi, X = Xp * Math.cos(psi) + Br * Math.sin(psi); // Z' = -Br
    return Math.atan2(Y, X) / d2r;
  }
  declination.model = 'WMM2025'; declination.validUntil = 2030;
  return declination;
});

})();
(function(){var self=PRIV;
self.SATELLITES_DATA=[{"id": "nilesat7w", "name_ar": "نايل سات 7W", "name_en": "Nilesat 201/301 (7°W)", "lon": -7.0, "lon_label": "7°W", "hemisphere": "W", "bands": ["Ku"], "band_verified": true, "source_note": "Nilesat 201/301 7.0°W", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "eutelsat8w", "name_ar": "يوتلسات 8W", "name_en": "Eutelsat 8 West B", "lon": -8.0, "lon_label": "8°W", "hemisphere": "W", "bands": ["C", "Ku"], "band_verified": true, "source_note": "Eutelsat 8 West B 8.0°W", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "eutelsat5w", "name_ar": "يوتلسات 5W", "name_en": "Eutelsat 5 West B", "lon": -5.0, "lon_label": "5°W", "hemisphere": "W", "bands": ["Ku"], "band_verified": true, "source_note": "Eutelsat 5 West B 5.0°W", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "amos4w", "name_ar": "أموس 4W (دروريه 1)", "name_en": "Amos slot 4°W (Dror 1)", "lon": -4.0, "lon_label": "4°W", "hemisphere": "W", "bands": ["Ku"], "band_verified": true, "source_note": "Dror 1 4.0°W (the former Amos 4W slot name; operator Spacecom)", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "telstar15w", "name_ar": "تلستار 15W", "name_en": "Telstar 12 Vantage", "lon": -15.0, "lon_label": "15°W", "hemisphere": "W", "bands": ["Ku"], "band_verified": true, "source_note": "Telstar 12 Vantage 15.0°W", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "abs3a3w", "name_ar": "ABS-3A 3W", "name_en": "ABS-3A", "lon": -3.0, "lon_label": "3°W", "hemisphere": "W", "bands": ["C", "Ku"], "band_verified": true, "source_note": "ABS-3A 3.0°W", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "express14w", "name_ar": "إكسبريس AM8 14W", "name_en": "Express AM8", "lon": -14.0, "lon_label": "14°W", "hemisphere": "W", "bands": ["C", "Ku"], "band_verified": true, "source_note": "Express AM 8 14.0°W", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/atlantic.html"]}, {"id": "eutelsat7e", "name_ar": "يوتلسات 7E", "name_en": "Eutelsat 7C", "lon": 7.0, "lon_label": "7°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Eutelsat 7C 7.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eutelsat9e", "name_ar": "يوتلسات 9E", "name_en": "Eutelsat 9B", "lon": 9.0, "lon_label": "9°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Eutelsat 9B 9.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eutelsat10e", "name_ar": "يوتلسات 10E", "name_en": "Eutelsat 10B", "lon": 10.0, "lon_label": "10°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": true, "source_note": "Eutelsat 10B 10.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "hotbird13e", "name_ar": "هوت بيرد 13E", "name_en": "Hot Bird 13F/13G", "lon": 13.0, "lon_label": "13°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Hot Bird 13F/13G 13.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eutelsat16e", "name_ar": "يوتلسات 16E", "name_en": "Eutelsat 16D", "lon": 16.0, "lon_label": "16°E", "hemisphere": "E", "bands": ["Ku", "Ka"], "band_verified": true, "source_note": "Eutelsat 16D 16.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "amos17e", "name_ar": "أموس 17E", "name_en": "Amos 17", "lon": 17.0, "lon_label": "17°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": true, "source_note": "Amos 17 17.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "astra19e", "name_ar": "أسترا 19.2E", "name_en": "Astra 1N/1P/1M", "lon": 19.2, "lon_label": "19.2°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Astra 1N 19.2°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "arabsat20e", "name_ar": "عرب سات 5C 20E", "name_en": "Arabsat 5C", "lon": 20.0, "lon_label": "20°E", "hemisphere": "E", "bands": ["C"], "band_verified": true, "source_note": "Arabsat 5C 20.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eutelsat21e", "name_ar": "يوتلسات 21.6E", "name_en": "Eutelsat 21B", "lon": 21.6, "lon_label": "21.6°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Eutelsat 21B 21.6°E on KingOfSat (LyngSat rounds to 21.5°E)", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eshail25e", "name_ar": "قطر - الشهيل 25.5E", "name_en": "Es'hail 1", "lon": 25.5, "lon_label": "25.5°E", "hemisphere": "E", "bands": ["Ku", "Ka"], "band_verified": true, "source_note": "Es'hail 1 25.5°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "badr26e", "name_ar": "بدر 26E", "name_en": "Badr 7 / Badr 8", "lon": 26.0, "lon_label": "26°E", "hemisphere": "E", "bands": ["Ku", "C"], "band_verified": true, "source_note": "Badr 7, Badr 8 26.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "astra28e", "name_ar": "أسترا 28.2E", "name_en": "Astra 2E/2F/2G", "lon": 28.2, "lon_label": "28.2°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Astra 2E/2F/2G 28.2°E (LyngSat lists 28.3°E)", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "arabsat30e", "name_ar": "عرب سات 30.5E", "name_en": "Arabsat 5A / 6A (and Badr 5)", "lon": 30.5, "lon_label": "30.5°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Arabsat 5A, 6A 30.5°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "turksat31e", "name_ar": "تركسات 31E", "name_en": "Türksat 5A", "lon": 31.0, "lon_label": "31°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Turksat 5A 31.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eutelsat33e", "name_ar": "يوتلسات 33E", "name_en": "Eutelsat 33F", "lon": 33.0, "lon_label": "33°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": true, "source_note": "Eutelsat 33F 33.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/europe.html"]}, {"id": "eutelsat36e", "name_ar": "يوتلسات 36E / إكسبريس AMU1", "name_en": "Eutelsat 36D / Express AMU1", "lon": 36.0, "lon_label": "36°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": false, "source_note": "Eutelsat 36D, Express AMU1 36.0°E (band not read on a fetched page)", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "paksat38e", "name_ar": "باك سات 38E", "name_en": "Paksat MM1R", "lon": 38.0, "lon_label": "38°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": false, "source_note": "Paksat MM1R 38.0°E (KingOfSat orbital slot; actual longitude 38.3°E) band not confirmed", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "hellas39e", "name_ar": "هيلاس سات 39E", "name_en": "Hellas Sat 3/4", "lon": 39.0, "lon_label": "39°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": false, "source_note": "Hellas Sat 3/4 39.0°E (band not read on a fetched page)", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "express40e", "name_ar": "إكسبريس AM7 40E", "name_en": "Express AM7", "lon": 40.0, "lon_label": "40°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": false, "source_note": "Express AM 7 40.0°E (band not read on a fetched page)", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "turksat42e", "name_ar": "تركسات 42E", "name_en": "Türksat 3A/4A/5B/6A", "lon": 42.0, "lon_label": "42°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": false, "source_note": "Turksat 4A, 3A, 5B, 6A 42.0°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "azerspace46e", "name_ar": "أذربيجان (أذرسبيس) 46E", "name_en": "Azerspace-1", "lon": 46.0, "lon_label": "46°E", "hemisphere": "E", "bands": ["Ku", "C"], "band_verified": false, "source_note": "Azerspace-1 46.0°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "yamal49e", "name_ar": "يامال 601 49E", "name_en": "Yamal 601", "lon": 49.0, "lon_label": "49°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": false, "source_note": "Yamal 601 49.0°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "turkmen52e", "name_ar": "تركمان 52E", "name_en": "TurkmenÄlem / MonacoSat", "lon": 52.0, "lon_label": "52°E", "hemisphere": "E", "bands": ["Ku"], "band_verified": false, "source_note": "TurkmenÄlem/MonacoSat 52.0°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "yahsat52e", "name_ar": "ياه سات 52.5E", "name_en": "Al Yah 1", "lon": 52.5, "lon_label": "52.5°E", "hemisphere": "E", "bands": ["Ku", "Ka"], "band_verified": false, "source_note": "Al Yah 1 52.5°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "expressam6", "name_ar": "إكسبريس AM6 53E", "name_en": "Express AM6", "lon": 53.0, "lon_label": "53°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": true, "source_note": "Express AM6 53.0°E; LyngSat shows C and Ku beams", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/Express-AM6.html"]}, {"id": "nss57e", "name_ar": "NSS 57E", "name_en": "NSS 12", "lon": 57.0, "lon_label": "57°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": false, "source_note": "NSS 12 57.0°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "intelsat68e", "name_ar": "إنتلسات 68.5E", "name_en": "Intelsat 20", "lon": 68.5, "lon_label": "68.5°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": false, "source_note": "Intelsat 20 68.5°E", "sources": ["https://en.kingofsat.net/satellites.php"]}, {"id": "abs2", "name_ar": "ABS-2 75E", "name_en": "ABS-2/2A", "lon": 75.0, "lon_label": "75°E", "hemisphere": "E", "bands": ["C", "Ku"], "band_verified": true, "source_note": "ABS-2 75.0°E", "sources": ["https://en.kingofsat.net/satellites.php", "https://www.lyngsat.com/asia.html"]}];
})();
(function(){var self=PRIV;
/* compass.js - واجهة بوصلة الأقمار. SatCompass.mount(el, {baseUrl}) */
(function () {
  'use strict';
  var S = self.SatFinder;
  var NS = 'http://www.w3.org/2000/svg';
  function h(tag, attrs, html) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }

  function loadSats() { return Promise.resolve(self.SATELLITES_DATA.map(function (x) { return x; })); }

  function discSVG() {
    var t = '<svg viewBox="0 0 320 320" aria-label="بوصلة"><circle cx="160" cy="160" r="150" fill="#0f1a30" stroke="#1f2d4a" stroke-width="2"/>' +
      '<g class="ring" id="scRing"><circle cx="160" cy="160" r="140" fill="none" stroke="#2dd4bf" stroke-opacity=".35"/>';
    for (var a = 0; a < 360; a += 10) {
      var big = a % 30 === 0, r1 = big ? 122 : 130, rad = a * Math.PI / 180;
      t += '<line x1="' + (160 + 140 * Math.sin(rad)) + '" y1="' + (160 - 140 * Math.cos(rad)) + '" x2="' + (160 + r1 * Math.sin(rad)) + '" y2="' + (160 - r1 * Math.cos(rad)) + '" stroke="#8ea0bd" stroke-width="' + (big ? 2 : 1) + '"/>';
    }
    [['N', 0, '#f87171'], ['E', 90, '#e6edf7'], ['S', 180, '#e6edf7'], ['W', 270, '#e6edf7']].forEach(function (d) {
      var rad = d[1] * Math.PI / 180, x = 160 + 104 * Math.sin(rad), y = 160 - 104 * Math.cos(rad);
      t += '<text x="' + x + '" y="' + y + '" fill="' + d[2] + '" font-size="18" font-weight="700" text-anchor="middle" dominant-baseline="central" transform="rotate(' + d[1] + ' ' + x + ' ' + y + ')">' + d[0] + '</text>';
    });
    // سهم القمر على القرص (يتحرك بتدوير المجموعة)
    t += '<g id="scSat"><line x1="160" y1="160" x2="160" y2="34" stroke="#2dd4bf" stroke-width="4" stroke-linecap="round"/>' +
      '<polygon points="160,14 148,42 172,42" fill="#2dd4bf"/><circle cx="160" cy="160" r="6" fill="#2dd4bf"/></g></g>' +
      // علامة اتجاه الجهاز ثابتة فوق
      '<polygon points="160,2 152,18 168,18" fill="#fbbf24"/></svg>';
    return t;
  }

  function mount(el, opts) {
    opts = opts || {};
    el.innerHTML = ''; el.classList.add('sc');
    var st = { sat: null, site: null, heading: null, decl: 0, declManual: null, sensor: 'none', listening: false, calc: null };
    el.appendChild(h('h2', {}, 'بوصلة الأقمار'));
    el.insertAdjacentHTML('beforeend',
      '<label>القمر</label><select id="scSatSel"></select>' +
      '<label>الموقع</label><div class="scrow"><button id="scGps" class="pri">موقعي (GPS)</button><select id="scCity"><option value="">اختر مدينة</option></select></div>' +
      '<div class="stat" id="scSiteStat">لم يتم تحديد الموقع</div>' +
      '<div class="alert bad" id="scNoSensor" style="display:none"></div>' +
      '<div class="big"><b id="scAz">--</b><small>الاتجاه (Azimuth) بالنسبة للشمال الحقيقي</small></div>' +
      '<div class="turn" id="scTurn"></div>' +
      '<div class="disc">' + discSVG() + '</div>' +
      '<div class="grid3"><div class="cell"><b id="scEl">--</b><span>الارتفاع Elevation</span></div><div class="cell"><b id="scSk">--</b><span>ميل LNB Skew</span></div><div class="cell"><b id="scHd">--</b><span>اتجاه الموبايل</span></div></div>' +
      '<div class="stat" id="scNote"></div>' +
      '<div class="scrow"><button id="scStart" class="pri">تشغيل البوصلة</button><button id="scCal">معايرة</button></div>' +
      '<div class="stat" id="scDeclStat">الانحراف المغناطيسي: يُحسب تلقائيًا بعد تحديد الموقع (WMM2025).</div>' +
      '<details style="margin:4px 0"><summary class="stat" style="cursor:pointer;min-height:44px;display:flex;align-items:center">إعدادات متقدمة</summary><label>تعديل يدوي للانحراف (درجات، شرق +). اتركه فارغًا للحساب التلقائي</label><input id="scDecl" type="number" step="0.1" inputmode="decimal" placeholder="تلقائي"></details>' +
      '<div class="alert">البوصلة بتتأثر بالمعادن والقضبان والموتور. ابعد الموبايل متر تقريبًا عن الطبق والسطج الحديد، واستخدم الزاوية الرقمية للتأكد.</div>' +
      '<dialog id="scDlg"><h2>معايرة البوصلة</h2><svg class="fig8" viewBox="0 0 140 70"><path d="M70 35 C70 5 10 5 10 35 S70 65 70 35 S130 5 130 35 S70 65 70 35" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-dasharray="6 5"/></svg>' +
      '<p style="font-size:14px;line-height:1.8">امسك الموبايل وحرّكه في الهوا بشكل رقم <b>8</b> كذا مرة، ولف رسغك مع الحركة. ابعد عن أي معدن. بعدها راقب الاتجاه، وقارنه بالزاوية الرقمية.</p><button id="scDlgOk" class="pri" style="width:100%">تمام</button></dialog>');
    var destroyFns = [];
    var $ = function (id) { return el.querySelector('#' + id); };

    function status(msg) { $('scNote').textContent = msg || ''; }
    function update() {
      var D = self.SatFinder && self.SatFinder.declination;
      if (st.declManual != null) { st.decl = st.declManual; $('scDeclStat').textContent = 'الانحراف المغناطيسي: ' + f1(st.decl) + '° (يدوي)'; }
      else if (st.site && D) { st.decl = D(st.site.lat, st.site.lon, new Date()); $('scDeclStat').textContent = 'الانحراف المغناطيسي: ' + (st.decl >= 0 ? 'شرق ' : 'غرب ') + f1(Math.abs(st.decl)) + '° (تلقائي، WMM2025)'; }
      else st.decl = 0;
      if (st.sat && st.site) {
        var c = S.calc(st.site.lat, st.site.lon, st.sat.lon); st.calc = c;
        $('scAz').textContent = f1(c.azimuth) + '°';
        $('scEl').textContent = f1(c.elevation) + '°';
        $('scSk').textContent = (c.skew >= 0 ? '+' : '') + f1(c.skew) + '°';
        if (!c.visible) status('القمر تحت الأفق من هذا الموقع، مش هتقدر تشوفه.');
        else status('ميل LNB: الموجب = لف في اتجاه عقارب الساعة بالنظر من خلف الطبق.');
      } else { $('scAz').textContent = $('scEl').textContent = $('scSk').textContent = '--'; st.calc = null; }
      var ring = $('scRing'), sat = $('scSat'), turn = $('scTurn');
      var hd = st.heading == null ? null : S.trueHeading(st.heading, st.decl);
      $('scHd').textContent = hd == null ? '--' : Math.round(hd) + '°';
      ring.style.transform = 'rotate(' + (hd == null ? 0 : -hd) + 'deg)';
      sat.setAttribute('transform', st.calc ? 'rotate(' + st.calc.azimuth + ' 160 160)' : 'rotate(0 160 160)');
      sat.style.display = st.calc ? '' : 'none';
      if (st.calc && hd != null) {
        var d = S.turnTo(st.calc.azimuth, hd), ad = Math.abs(d);
        turn.className = 'turn' + (ad <= 3 ? ' ok' : '');
        turn.textContent = ad <= 3 ? '✔ على الاتجاه' : (d > 0 ? 'لف يمين ' : 'لف شمال ') + Math.round(ad) + '°';
      } else turn.textContent = '';
    }

    function noSensor(msg) {
      var a = $('scNoSensor'); a.style.display = ''; a.textContent = msg + ' استخدم الزاوية الرقمية مع بوصلة تانية.';
      st.sensor = 'none'; st.heading = null; update();
    }
    var lastEvt = 0, gotEvt = false;
    function onOrient(ev) {
      var hd = null;
      if (typeof ev.webkitCompassHeading === 'number' && !isNaN(ev.webkitCompassHeading)) hd = ev.webkitCompassHeading;
      else if (ev.alpha != null && (ev.absolute || ev.type === 'deviceorientationabsolute'))
        hd = (ev.beta != null && ev.gamma != null) ? S.headingFromEuler(ev.alpha, ev.beta, ev.gamma) : S.norm360(360 - ev.alpha);
      if (hd == null) return;
      gotEvt = true; var now = Date.now(); if (now - lastEvt < 40) return; lastEvt = now;
      st.heading = S.smooth(st.heading, hd, 0.25); update();
    }
    function listen() {
      if (st.listening) return; st.listening = true;
      var onPlain = function (e) { if (typeof e.webkitCompassHeading === 'number' || !('ondeviceorientationabsolute' in window)) onOrient(e); };
      if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onPlain, true);
      destroyFns.push(function () { window.removeEventListener('deviceorientationabsolute', onOrient, true); window.removeEventListener('deviceorientation', onPlain, true); st.listening = false; });
      setTimeout(function () { if (!gotEvt) noSensor('مفيش حساس بوصلة في الجهاز ده أو مش بيبعت بيانات.'); }, 2500);
    }
    $('scStart').onclick = function () {
      $('scNoSensor').style.display = 'none';
      if (!('DeviceOrientationEvent' in window)) return noSensor('المتصفح ده مفيهوش حساس اتجاه.');
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') listen(); else noSensor('تم رفض إذن الحساسات.');
        }).catch(function () { noSensor('تعذر طلب إذن الحساسات (لازم HTTPS).'); });
      } else listen();
    };
    $('scCal').onclick = function () { var d = $('scDlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); };
    $('scDlgOk').onclick = function () { $('scDlg').close ? $('scDlg').close() : $('scDlg').removeAttribute('open'); };
    $('scDecl').oninput = function () { st.declManual = this.value === '' || isNaN(parseFloat(this.value)) ? null : parseFloat(this.value); update(); };

    S.CITIES.forEach(function (c, i) { var o = h('option', { value: i }); o.textContent = c.ar; $('scCity').appendChild(o); });
    $('scCity').onchange = function () {
      if (this.value === '') return; var c = S.CITIES[+this.value];
      st.site = { lat: c.lat, lon: c.lon, name: c.ar }; $('scSiteStat').textContent = 'الموقع: ' + c.ar + ' (مدينة)'; update();
    };
    $('scGps').onclick = function () {
      if (!navigator.geolocation) { $('scSiteStat').textContent = 'GPS غير متاح، اختر مدينة من القايمة.'; return; }
      $('scSiteStat').textContent = 'جاري تحديد الموقع...';
      navigator.geolocation.getCurrentPosition(function (p) {
        st.site = { lat: p.coords.latitude, lon: p.coords.longitude, name: 'GPS' };
        $('scSiteStat').textContent = 'GPS: ' + p.coords.latitude.toFixed(3) + ', ' + p.coords.longitude.toFixed(3) + ' (±' + Math.round(p.coords.accuracy) + 'م)'; update();
      }, function () { $('scSiteStat').textContent = 'تم رفض GPS أو فشل. اختر مدينة من القايمة.'; },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    };
    loadSats(opts.baseUrl).then(function (list) {
      list.sort(function (a, b) { return a.lon - b.lon; }); var sel = $('scSatSel');
      list.forEach(function (s, i) { var o = h('option', { value: i }); o.textContent = s.name_ar + ' \u2013 ' + s.bands.join('/'); sel.appendChild(o); });
      var def = list.findIndex(function (s) { return s.id === 'nilesat7w'; });
      sel.onchange = function () { st.sat = list[+sel.value]; update(); };
      sel.value = def < 0 ? 0 : def; st.sat = list[+sel.value]; update();
    }).catch(function () { $('scSiteStat').textContent = 'تعذر تحميل قايمة الأقمار.'; });
    update();
    return { state: st, update: update, destroy: function () { destroyFns.forEach(function (f) { f(); }); destroyFns = []; } };
  }
  self.SatCompass = { mount: mount };
})();

})();
var CSS=`.sc{--bg:#0b1220;--card:#111b30;--line:#1f2d4a;--tq:#2dd4bf;--tx:#e6edf7;--mut:#8ea0bd;--warn:#fbbf24;--bad:#f87171;
 direction:rtl;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;background:var(--bg);color:var(--tx);padding:12px;max-width:520px;margin:0 auto;box-sizing:border-box}
.sc *{box-sizing:border-box}
.sc h2{font-size:18px;margin:0 0 10px;color:var(--tq)}
.sc label{display:block;font-size:13px;color:var(--mut);margin:8px 0 3px}
.sc select,.sc input{width:100%;min-height:44px;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:0 10px;font-size:15px}
.sc .scrow{display:flex;gap:8px}.sc .scrow>*{flex:1;min-width:0}
.sc button{min-height:44px;border-radius:10px;border:1px solid var(--tq);background:transparent;color:var(--tq);font-size:14px;padding:0 10px;cursor:pointer}
.sc button.pri{background:var(--tq);color:#042f2e;font-weight:700}
.sc .stat{font-size:13px;color:var(--mut);margin:6px 0;min-height:16px}
.sc .alert{background:#2a1f05;border:1px solid var(--warn);color:var(--warn);border-radius:10px;padding:8px 10px;font-size:13px;margin:8px 0;line-height:1.6}
.sc .alert.bad{background:#2a0d0d;border-color:var(--bad);color:var(--bad)}
.sc .big{text-align:center;margin:8px 0 2px}
.sc .big b{font-size:52px;line-height:1;color:var(--tq);font-variant-numeric:tabular-nums}
.sc .big small{display:block;font-size:13px;color:var(--mut)}
.sc .turn{text-align:center;font-size:16px;min-height:24px;margin-bottom:6px}
.sc .turn.ok{color:#4ade80;font-weight:700}
.sc .disc{position:relative;width:min(100%,320px);aspect-ratio:1;margin:6px auto}
.sc .disc svg{width:100%;height:100%;display:block}
.sc .ring{transform-origin:160px 160px;transition:transform .08s linear}
.sc .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}
.sc .cell{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 4px;text-align:center}
.sc .cell b{display:block;font-size:20px;color:var(--tx);font-variant-numeric:tabular-nums;direction:ltr}
.sc .cell span{font-size:12px;color:var(--mut)}
.sc dialog{background:var(--card);color:var(--tx);border:1px solid var(--tq);border-radius:12px;max-width:90vw;direction:rtl}
.sc .fig8{width:140px;height:70px;display:block;margin:6px auto}
`;
var inst=null;
function injectCss(){ if(document.getElementById('ajs-compass-css')) return; var st=document.createElement('style'); st.id='ajs-compass-css'; st.textContent=CSS; document.head.appendChild(st); }
window.AJS_COMPASS={
  version:'1.0',
  render:function(host){
    injectCss();
    if(inst&&inst.destroy) try{inst.destroy();}catch(e){}
    var el=(host&&host.nodeType===1)?host:document.createElement('div');
    inst=PRIV.SatCompass.mount(el,{});
    window.AJS_COMPASS._last=inst;
    return el;
  },
  destroy:function(){ if(inst&&inst.destroy) inst.destroy(); inst=null; }
};
})();
