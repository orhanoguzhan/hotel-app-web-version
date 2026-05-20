import { Router } from 'express';
import { getWeatherByCity } from '../controllers/weather';

const router = Router();

// MGM Hava durumu proxy endpoint
// GET /api/weather?il=Antalya&ilce=Manavgat
router.get('/', getWeatherByCity);

export default router;
