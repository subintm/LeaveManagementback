const Leave = require("../models/Leave");

exports.applyLeave = async (req, res) => {
  try {
    const { fromDate, toDate, reason } =
      req.body;

    if (
      new Date(fromDate) >
      new Date(toDate)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "From Date cannot be greater than To Date",
      });
    }

    const days =
      Math.ceil(
        (new Date(toDate) -
          new Date(fromDate)) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    if (days > 10) {
      return res.status(400).json({
        success: false,
        message:
          "Leave cannot exceed 10 days",
      });
    }

    const overlap = await Leave.findOne({
      employee: req.user.id,
      fromDate: { $lte: toDate },
      toDate: { $gte: fromDate },
    });

    if (overlap) {
      return res.status(400).json({
        success: false,
        message:
          "Overlapping leave exists",
      });
    }

    const leave = await Leave.create({
      employee: req.user.id,
      fromDate,
      toDate,
      reason,
    });

    res.status(201).json({
      success: true,
      message:
        "Leave Applied Successfully",
      data: leave,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMyLeaves = async (req, res) => {
  const leaves = await Leave.find({
    employee: req.user.id,
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: leaves,
  });
};

exports.getAllLeaves = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const skip = (page - 1) * limit;

    const status = req.query.status;
    const search = req.query.search;

    let query = {};

    if (status) {
      query.status = status;
    }

    let leaves = await Leave.find(query)
      .populate("employee", "name email")
      .sort({ createdAt: -1 });

    if (search) {
      leaves = leaves.filter((leave) =>
        leave.employee?.name
          ?.toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    const total = leaves.length;

    const paginatedLeaves = leaves.slice(
      skip,
      skip + limit
    );

    res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: paginatedLeaves,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getLeaveStats = async (req, res) => {
  try {
    const pending = await Leave.countDocuments({
      status: "Pending",
    });

    const approved = await Leave.countDocuments({
      status: "Approved",
    });

    const rejected = await Leave.countDocuments({
      status: "Rejected",
    });

    res.status(200).json({
      success: true,
      data: {
        pending,
        approved,
        rejected,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateLeaveStatus = async (
  req,
  res
) => {
  const { status } = req.body;

  const leave =
    await Leave.findById(
      req.params.id
    );

  if (!leave) {
    return res.status(404).json({
      success: false,
      message: "Leave Not Found",
    });
  }

  leave.status = status;

  await leave.save();

  res.json({
    success: true,
    message: `Leave ${status}`,
  });
};

exports.cancelLeave = async (
  req,
  res
) => {
  const leave =
    await Leave.findById(
      req.params.id
    );

  if (!leave) {
    return res.status(404).json({
      success: false,
      message: "Leave Not Found",
    });
  }

  if (
    leave.employee.toString() !==
    req.user.id
  ) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized",
    });
  }

  await leave.deleteOne();

  res.json({
    success: true,
    message: "Leave Cancelled",
  });
};