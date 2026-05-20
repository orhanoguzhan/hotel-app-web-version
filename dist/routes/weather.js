"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const weather_1 = require("../controllers/weather");
const router = (0, express_1.Router)();
// MGM Hava durumu proxy endpoint
// GET /api/weather?il=Antalya&ilce=Manavgat
router.get('/', weather_1.getWeatherByCity);
exports.default = router;
//# sourceMappingURL=weather.js.map