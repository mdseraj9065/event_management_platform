import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { createEvent, listEvents, getEvent, updateEvent, deleteEvent, publicEvent, dashboard, participants, getLandingPage, saveLandingPage, publishLandingPage, uploadLandingPageImage, ownEvent } from "../controllers/eventController.js";
import { saveFields, saveTickets } from "../controllers/configController.js";
import { registerParticipant } from "../controllers/registrationController.js";
import { uploadLogo } from "../config/cloud-config.js";

const router = Router();
router.get("/public/:slug", publicEvent);
router.post("/public/:slug/register", registerParticipant);
router.use(protect);
router.get("/dashboard", dashboard);
router.route("/")
.get(listEvents)
.post(uploadLogo.fields([
    {name : "logo", maxCount : 1},
    {name : "banner", maxCount : 1}
]), createEvent);
router.get("/:id/participants", participants);
router.put("/:id/form-fields",ownEvent,saveFields);
router.put("/:id/tickets",ownEvent,saveTickets);
router.route("/:id").get(getEvent).patch(ownEvent, uploadLogo.fields([{name:"logo",maxCount:1},{name:"banner",maxCount:1}]),updateEvent).delete(deleteEvent);

router.route('/:id/landing-page')
.get(protect, getLandingPage)
.put(protect, saveLandingPage);

router.post(
  "/:id/landing-page/images",
  ownEvent,
  uploadLogo.single("image"),
  uploadLandingPageImage
);

router
.route("/:id/landing-page/publish")
.patch(protect, publishLandingPage);

export default router;
