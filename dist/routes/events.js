"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const events_1 = require("../controllers/events");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', events_1.getEvents);
router.post('/', auth_1.authMiddleware, events_1.createEvent);
router.put('/:id', auth_1.authMiddleware, events_1.updateEvent);
router.delete('/:id', auth_1.authMiddleware, events_1.deleteEvent);
exports.default = router;
//# sourceMappingURL=events.js.map