import { Router } from "express";
import * as authController from '../controllers/auth.controller.js'
const authRouter =Router();


authRouter.post("/resister",authController.resister);

export default authRouter;