const express = require('express');
const { getTeamMembers, getTeamMemberById, createTeamMember, updateTeamMember, deleteTeamMember } = require('../controllers/TeamMemberController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const uploadTeamImage = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

const router = express.Router();

router.route('/').get(getTeamMembers).post(adminProtect, uploadTeamImage, createTeamMember);
router.route('/:id').get(getTeamMemberById).put(adminProtect, uploadTeamImage, updateTeamMember).delete(adminProtect, deleteTeamMember);

module.exports = router;
