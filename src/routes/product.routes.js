const express = require('express');
const router = express.Router();
const ClientController = require('../controllers/client.controller');
const ClientFaceRecognitionController = require('../controllers/clientFaceRecognition.controller');
const { isEmployee } = require('../middlewares/role.middleware');

router.get('/', isEmployee, ClientController.index);
router.post('/', isEmployee, ClientController.store);
router.get('/:id', isEmployee, ClientController.show);
router.put('/:id', isEmployee, ClientController.update);
router.delete('/:id', isEmployee, ClientController.destroy);
router.post('/:id/permissions', isEmployee, ClientController.permissions);
router.get('/:id/asistence-history', ClientController.getCheckinsAndPermissions);
router.post('/:id/face-register', isEmployee, ClientFaceRecognitionController.register);
router.post('/face-verify', isEmployee, ClientFaceRecognitionController.verify);

module.exports = router;