import { Router, type IRouter } from "express";
import healthRouter from "./health";
import companyLookupRouter from "./company-lookup";

const router: IRouter = Router();

router.use(healthRouter);
router.use(companyLookupRouter);

export default router;
