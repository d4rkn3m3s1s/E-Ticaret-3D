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
import loyaltyRouter from "./loyalty";
import chatRouter from "./chat";
import rmaRouter from "./rma";
import blogRouter from "./blog";
import discountRulesRouter from "./discountRules";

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
router.use(loyaltyRouter);
router.use(chatRouter);
router.use(rmaRouter);
router.use(blogRouter);
router.use(discountRulesRouter);

export default router;
