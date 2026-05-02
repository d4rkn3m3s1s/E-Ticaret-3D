import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import cartRouter from "./cart";
import storeRouter from "./store";
import adminRouter from "./admin";
import authRouter from "./auth";
import customersRouter from "./customers";
import quotesRouter from "./quotes";
import cargoRouter from "./cargo";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(cartRouter);
router.use(storeRouter);
router.use(authRouter);
router.use(adminRouter);
router.use(customersRouter);
router.use(quotesRouter);
router.use(cargoRouter);

export default router;
