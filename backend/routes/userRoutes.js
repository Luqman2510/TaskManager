import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  getUsers,
  getUserById,
  getUsersByTeam,
  addFriend,
  removeFriend, 
  getFriends// ✅ Include this
} from "../controllers/userController.js";

const router = express.Router();

router.get("/", protect, getUsers);
router.get("/team/:teamId", protect, getUsersByTeam);
router.get("/friends", protect, getFriends); // ✅ Add this line


// ✅ Add this BEFORE the ":id" route to avoid conflict
router.post("/add-friend/:userId", protect, addFriend);
router.post("/remove-friend/:userId", protect, removeFriend);

router.get("/:id", protect, getUserById); // MUST come last

export default router;
