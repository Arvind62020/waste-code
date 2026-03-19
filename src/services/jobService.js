import {
  countAllJobs,
  createJob,
  deleteJobById,
  findAllJobs,
  findJobByEmail,
  findJobById,
  updateJobById,
  userUpdateJobById,
  // userMilestoneUpdateJobById
} from "../repositories/jobRepository.js";

import Job from "../schema/job.js";

export const createJobService = async (createJobObejct) => {
  const title = createJobObejct.title?.trim();
    const description = createJobObejct.description?.trim();
    const userId = createJobObejct.userId; 
    const targetDate = createJobObejct.targetDate || null;
    const milestone = createJobObejct.milestone || []; // ADDED milestone handling

    // Input validation
    if (!title || !description || !userId) {
        throw new Error("Missing required fields");
    }

    // Validate milestone structure if provided
    if (milestone.length > 0) {
        for (const mile of milestone) {
            if (!mile.id || typeof mile.id !== 'number') {
                throw new Error("Milestone ID must be a number");
            }
            if (!mile.mile || typeof mile.mile !== 'string' || mile.mile.length < 3) {
                throw new Error("Milestone description must be at least 3 characters");
            }
            if (typeof mile.status !== 'boolean') {
                throw new Error("Milestone status must be boolean");
            }
        }
    }

    const job = await createJob(title, description, userId, milestone, targetDate);       // PASS milestone

    return job;
}




export const getAllJobsService = async (offset = 0, limit = 10) => {
  const jobs = await findAllJobs(offset, limit);
  const totalDocuments = await countAllJobs();
  const totalPages = Math.ceil(totalDocuments / limit);

  return {
    jobs,
    totalPages,
    totalDocuments
  };
};

export const getJobByIdService = async (id) => {
  
  const job = await findJobById(id);
  
  if (!job) {
    throw {
      status: 404,
      message: "Job not found"
    };
  }

  return {
    job,
    
  };
};



export const getJobByEmailService = async (assignTo) => {
  const jobs = await findJobByEmail(assignTo); // Changed from findJobById
  
  if (!jobs || jobs.length === 0) {
    throw {
      status: 404,
      message: "No jobs found for this email"
    };
  }

  return {
    jobs  // Return array of jobs, not single job
  };
};


export const deleteJobService = async (id, userId) => {
  const job = await findJobById(id);
  
  if (!job) {
    throw {
      status: 404,
      message: "Job not found"
    };
  }

  if (job.userId.toString() !== userId.toString()) {
    throw {
      status: 403,
      message: "Unauthorized to delete this job"
    };
  }

  return await deleteJobById(id);
};

export const updateJobService = async (id, userId, updateData) => {
  const job = await findJobById(id);
  
  if (!job) {
    throw {
      status: 404,
      message: "Job not found"
    };
  }

  if (job.userId.toString() !== userId.toString()) {
    throw {
      status: 403,
      message: "Unauthorized to update this job"
    };
  }

  // Clean update data
  const cleanedUpdate = {
    ...updateData,
    title: updateData.title?.trim(),
    description: updateData.description?.trim(),
    assignTo: updateData.assignTo?.trim(),
    targetDate:updateData.targetDate?.trim()
  };

  return await updateJobById(id, cleanedUpdate);
};


export const UserUpdateJobService = async (id, userId, updateData) => {
  const job = await findJobById(id);
  
  if (!job) {
    throw {
      status: 404,
      message: "Job not found"
    };
  }

  

  // Clean update data
  const cleanedUpdate = {
    ...updateData,
    title: updateData.title?.trim(),
    description: updateData.description?.trim(),
    assignTo: updateData.assignTo?.trim(),
    targetDate:updateData.targetDate?.trim()
  };

  return await userUpdateJobById(id, cleanedUpdate);
};



// Add this import at the top


// Remove the complex function and replace with this simple one:
export const UserMilestoneUpdateJobService = async (id, userId, milestone) => {
  try {
    // Basic validation
    if (!Array.isArray(milestone)) {
      throw { status: 400, message: "Milestone must be an array" };
    }

    // Find job and verify ownership
    const job = await Job.findOne({ _id: id, userId: userId });
    
    if (!job) {
      throw {
        status: 404,
        message: "Job not found or you don't have permission"
      };
    }

    // Update milestone field directly
    job.milestone = milestone;
    job.updatedAt = new Date();
    
    // Save the job
    const updatedJob = await job.save();
    
    return updatedJob;
  } catch (error) {
    console.error("Milestone update error:", error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      throw { status: 400, message: error.message };
    }
    
    throw error;
  }
};

// Remove these if not needed elsewhere:
// export const findJobByIdAndUserId = async (id, userId) => {
//   return await Job.findOne({ _id: id, userId: userId }).exec();
// };