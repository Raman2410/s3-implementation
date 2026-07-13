import express from 'express';
import {s3Test} from '../controllers/s3_test.controller.js';
const router  = express.Router();

router.get('/s3-test', s3Test);

export default router;