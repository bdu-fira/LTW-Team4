const express = require('express');
const router = express.Router();
const wc = require('../controllers/warranty.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

/* ── User routes (cần đăng nhập) ── */
router.get('/',              verifyToken, wc.getMyWarranties);
router.get('/:id',           verifyToken, wc.getWarrantyDetail);
router.post('/register',     verifyToken, wc.registerWarranty);
router.post('/:id/request',  verifyToken, wc.submitRequest);

/* ── Admin routes ── */
router.get('/admin/all',            verifyToken, requireRole('admin'), wc.adminGetAll);
router.get('/admin/requests',       verifyToken, requireRole('admin'), wc.adminGetRequests);
router.put('/admin/requests/:id',   verifyToken, requireRole('admin'), wc.adminUpdateRequest);
router.put('/admin/:id',            verifyToken, requireRole('admin'), wc.adminUpdateWarranty);

module.exports = router;
