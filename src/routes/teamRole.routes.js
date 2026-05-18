const express = require('express');
const router = express.Router();
const { createTeamRole } = require('../controller/teamRole.controller');
const isAuth = require('../middleware/isAuth');

// @route   POST /api/v1/team-roles
// @desc    Create a new team role
// @access  Private (Admin or Agency)
router.post('/', isAuth, createTeamRole);

module.exports = router;
