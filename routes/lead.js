const express = require("express");
const Lead = require("../models/Lead");

const router = express.Router();

// Create a new lead
router.post("/addlead", async (req, res) => {
  const { name, email, company, phone, status } = req.body;

  try {
    const existingLead = await Lead.findOne({ email });
    
    if (existingLead) {
      return res.status(400).json({ 
        message: "A lead with this email already exists",
        existingLead: {
          name: existingLead.name,
          email: existingLead.email,
          company: existingLead.company
        }
      });
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      company,
      status
    });

    res.status(201).json({ message: "Lead created successfully", lead });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: "A lead with this email already exists",
        field: Object.keys(err.keyValue)[0],
        value: Object.values(err.keyValue)[0]
      });
    }
    
    res.status(500).json({ 
      message: "Error creating lead", 
      error: err.message 
    });
  }
});

// Get all leads with pagination and filtering
router.get("/leads", async (req, res) => {
  try {
    const { page = 1, limit = 100, status, company } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (company) filter.company = new RegExp(company, 'i');

    const leads = await Lead.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await Lead.countDocuments(filter);

    res.status(200).json({
      leads,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalLeads: count
    });
  } catch (err) {
    res.status(500).json({ 
      message: "Error fetching leads", 
      error: err.message 
    });
  }
});

// Get a single lead by ID
router.get("/leads/:id", async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({ lead });
  } catch (err) {
    res.status(500).json({ 
      message: "Error fetching lead", 
      error: err.message 
    });
  }
});

// Search leads by name, email, or company
router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const leads = await Lead.find({
      $or: [
        { name: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
        { company: new RegExp(q, 'i') },
        { phone: new RegExp(q, 'i') }
      ]
    }).limit(20);

    res.status(200).json({ 
      count: leads.length,
      leads 
    });
  } catch (err) {
    res.status(500).json({ 
      message: "Error searching leads", 
      error: err.message 
    });
  }
});

// Update a lead
router.put("/leads/:id", async (req, res) => {
  try {
    const { name, email, company, phone, status } = req.body;
    
    // Check if trying to update email to one that already exists
    if (email) {
      const existingLead = await Lead.findOne({ 
        email, 
        _id: { $ne: req.params.id } 
      });
      
      if (existingLead) {
        return res.status(400).json({ 
          message: "A lead with this email already exists" 
        });
      }
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { name, email, company, phone, status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({ 
      message: "Lead updated successfully", 
      lead 
    });
  } catch (err) {
    res.status(500).json({ 
      message: "Error updating lead", 
      error: err.message 
    });
  }
});

// Delete a lead
router.delete("/leads/:id", async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({ 
      message: "Lead deleted successfully",
      deletedLead: {
        id: lead._id,
        name: lead.name,
        email: lead.email
      }
    });
  } catch (err) {
    res.status(500).json({ 
      message: "Error deleting lead", 
      error: err.message 
    });
  }
});

module.exports = router;