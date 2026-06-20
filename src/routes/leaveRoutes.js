const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus,
  cancelLeave,
  getLeaveStats,
} = require("../controllers/leaveController");


// =======================
// Employee Routes
// =======================

// Apply Leave
router.post(
  "/",
  authMiddleware,
  roleMiddleware("employee"),
  applyLeave
);

// View My Leaves
router.get(
  "/my-leaves",
  authMiddleware,
  roleMiddleware("employee"),
  getMyLeaves
);

// Cancel Leave
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("employee"),
  cancelLeave
);


// =======================
// Manager Routes
// =======================

// View All Leaves
router.get(
  "/all",
  authMiddleware,
  roleMiddleware("manager"),
  getAllLeaves
);

//stats
router.get(
  "/stats",
  authMiddleware,
  roleMiddleware("manager"),
  getLeaveStats
);

// Approve / Reject Leave
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("manager"),
  updateLeaveStatus
);

module.exports = router;