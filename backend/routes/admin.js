const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Class = require('../models/Class');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

// All routes are protected and require admin role
router.use(protect);
router.use(admin);

// @route   POST /api/admin/classes
// @desc    Create a new dance class
// @access  Private/Admin
router.post('/classes', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('instructor').trim().notEmpty().withMessage('Instructor name is required'),
  body('danceStyle').isIn(['Ballet', 'Hip Hop', 'Contemporary', 'Jazz', 'Salsa', 'Ballroom', 'Breakdance', 'Other']).withMessage('Invalid dance style'),
  body('level').isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Invalid level'),
  body('schedule.dayOfWeek').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).withMessage('Invalid day'),
  body('schedule.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid start time format'),
  body('schedule.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid end time format'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive number'),
  body('maxCapacity').isInt({ min: 1 }).withMessage('Max capacity must be a positive number'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const classData = {
      ...req.body,
      createdBy: req.user._id
    };

    const danceClass = await Class.create(classData);

    res.status(201).json({
      success: true,
      data: danceClass
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error creating class'
    });
  }
});

// @route   GET /api/admin/classes
// @desc    Get all classes (admin view)
// @access  Private/Admin
router.get('/classes', async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('createdBy', 'name email')
      .populate('enrolledStudents', 'name email')
      .sort('-createdAt');

    res.json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching classes'
    });
  }
});

// @route   GET /api/admin/classes/:id
// @desc    Get single class by ID
// @access  Private/Admin
router.get('/classes/:id', async (req, res) => {
  try {
    const danceClass = await Class.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('enrolledStudents', 'name email');

    if (!danceClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    res.json({
      success: true,
      data: danceClass
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching class'
    });
  }
});

// @route   PUT /api/admin/classes/:id
// @desc    Update a dance class
// @access  Private/Admin
router.put('/classes/:id', async (req, res) => {
  try {
    let danceClass = await Class.findById(req.params.id);

    if (!danceClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Don't allow updating enrolledStudents directly
    delete req.body.enrolledStudents;
    delete req.body.createdBy;

    danceClass = await Class.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: danceClass
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error updating class'
    });
  }
});

// @route   DELETE /api/admin/classes/:id
// @desc    Delete a dance class
// @access  Private/Admin
router.delete('/classes/:id', async (req, res) => {
  try {
    const danceClass = await Class.findById(req.params.id);

    if (!danceClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    await Class.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting class'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('enrolledClasses');

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users'
    });
  }
});

module.exports = router;
