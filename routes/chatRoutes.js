import { Router } from "express";
import {
  askChat,
  getChat,
  listChats,
  removeChat,
} from "../controllers/chatController.js";

const router = Router();

router.get("/", listChats);
router.get("/:id", getChat);
router.delete("/:id", removeChat);

export const askRouter = Router();
askRouter.post("/", askChat);

export default router;
