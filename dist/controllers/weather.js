"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWeatherByCity = void 0;
const axios_1 = __importDefault(require("axios"));
const MGM_BASE_URL = 'https://servis.mgm.gov.tr';
const mgmClient = axios_1.default.create({
    baseURL: MGM_BASE_URL,
    timeout: 15000,
    headers: {
        'Accept': 'application/json',
        'Origin': 'https://www.mgm.gov.tr',
        'Referer': 'https://www.mgm.gov.tr/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
});
// MGM Hadise kodları ve Türkçe açıklamaları
const HADISE_ADLARI = {
    'A': 'Açık',
    'AB': 'Az Bulutlu',
    'PB': 'Parçalı Bulutlu',
    'CB': 'Çok Bulutlu',
    'HY': 'Hafif Yağmurlu',
    'Y': 'Yağmurlu',
    'KY': 'Kuvvetli Yağmurlu',
    'KKY': 'Karla Karışık Yağmurlu',
    'K': 'Karlı',
    'HK': 'Hafif Karlı',
    'S': 'Sisli',
    'P': 'Sisli',
    'G': 'Gökgürültülü',
    'GSY': 'Sağanak Yağışlı',
};
// İl/ilçe merkez ID'sini bul
const getWeatherByCity = async (req, res) => {
    try {
        const il = req.query.il || 'Antalya';
        const ilce = req.query.ilce || 'Manavgat';
        console.log(`🌤️ MGM Proxy: ${il}/${ilce} sorgulanıyor...`);
        // 1. Merkez ID'sini bul
        let merkezId = '';
        const searchEndpoints = [
            { url: '/web/merkezler', params: { il, ilce } },
            { url: '/web/merkezler', params: { il, ilce: il } },
        ];
        for (const ep of searchEndpoints) {
            try {
                const resp = await mgmClient.get(ep.url, { params: ep.params });
                if (resp.data && resp.data.length > 0) {
                    merkezId = resp.data[0].merkezId;
                    console.log(`✅ Merkez bulundu: ${merkezId}`);
                    break;
                }
            }
            catch (e) {
                console.log(`MGM search (${ep.url}): ${e.message}`);
            }
        }
        if (!merkezId) {
            console.log('⚠️ MGM merkez bulunamadı, fallback kullanılıyor');
            return res.json({
                current: getFallbackWeather(ilce),
                forecast: [],
                location: { il, ilce, merkezId: null },
            });
        }
        // 2. Anlık hava durumu
        let currentWeather = null;
        try {
            const weatherResponse = await mgmClient.get('/web/sondurumlar', {
                params: { merkezid: merkezId },
            });
            if (weatherResponse.data && weatherResponse.data.length > 0) {
                const data = weatherResponse.data[0];
                currentWeather = {
                    temperature: Math.round(data.aktuel ?? data.sicaklik ?? data.sonSicaklik ?? 0),
                    feelsLike: Math.round(data.hissedilen ?? data.hissedilenSicaklik ?? 0),
                    humidity: data.nem ?? 0,
                    windSpeed: Math.round(data.ruzgarHiz ?? 0),
                    windDirection: data.ruzgarYon ?? '',
                    condition: data.hadise ?? data.hadiseKodu ?? 'A',
                    description: HADISE_ADLARI[data.hadise || data.hadiseKodu] || data.hadiseAdi || 'Bilinmiyor',
                    pressure: data.denizBasinc ?? data.aktuelBasinc ?? 0,
                    visibility: data.gorunurluk ?? data.gorus ?? 0,
                    location: `${ilce}, ${il}`,
                    source: 'MGM',
                    measuredAt: `${data.tarih || data.veriZamani || ''} ${data.saat || ''}`,
                };
                console.log(`🌡️ MGM: ${data.aktuel ?? data.sicaklik}°C, ${HADISE_ADLARI[data.hadise || data.hadiseKodu] || data.hadiseAdi}`);
            }
        }
        catch (weatherError) {
            console.error('MGM weather error:', weatherError.message);
        }
        // 3. 5 günlük tahmin (opsiyonel, hata önemli değil)
        let forecast = [];
        try {
            const forecastResponse = await mgmClient.get('/web/tahminler/gunluk', {
                params: { istno: merkezId },
            });
            if (forecastResponse.data && Array.isArray(forecastResponse.data)) {
                forecast = forecastResponse.data.slice(0, 5).map((item) => ({
                    date: item.tarih,
                    day: item.gun,
                    min: item.enDusuk,
                    max: item.enYuksek,
                    condition: item.hadise,
                    description: HADISE_ADLARI[item.hadise] || item.hadiseAdi || 'Bilinmiyor',
                    humidity: item.nem,
                    windSpeed: item.ruzgarHiz,
                    windDirection: item.ruzgarYon,
                }));
            }
        }
        catch (e) {
            console.log('MGM forecast unavailable:', e.message);
        }
        if (!currentWeather) {
            currentWeather = getFallbackWeather(ilce);
        }
        res.json({
            current: currentWeather,
            forecast,
            location: { il, ilce, merkezId },
        });
    }
    catch (error) {
        console.error('Weather controller error:', error);
        res.status(500).json({
            error: 'Failed to fetch weather data',
            fallback: getFallbackWeather('Manavgat'),
        });
    }
};
exports.getWeatherByCity = getWeatherByCity;
function getFallbackWeather(ilce) {
    return {
        temperature: 13,
        feelsLike: 13,
        humidity: 65,
        windSpeed: 10,
        condition: 'A',
        description: 'Açık',
        location: `${ilce} (Offline)`,
        source: 'Fallback',
    };
}
//# sourceMappingURL=weather.js.map