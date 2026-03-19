import Job from "../schema/job.js";


export const createJob = async (title, description, userId, milestone = [], targetDate = null) => {// ADDED milestone parameter
    try {

       

    const job = await Job.create({ 
        title, 
        description, 
        userId,
        assignTo: "na",
        accepted: "false",
        status: "open",  // ADDED
        targetDate: targetDate || new Date(), // Use provided date or current date
        milestone: milestone // USE the provided milestone array
    });




    return  job;
    } catch(error) {
        console.log("Repository error:", error);
        throw error;
    }
}

export const findAllJobs = async (offset = 0, limit = 10) => {
    return await Job.find()
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .populate('userId', 'username email _id')
        .exec();
};

export const countAllJobs = async () => {
    return await Job.countDocuments().exec();
};

export const findJobById = async (id) => {
    return await Job.findById(id).exec();
};




export const findJobByEmail = async (assignTo) => {

return await Job.find({ assignTo })
                         .sort({ createdAt: -1 }) // Newest first
                         .exec();

    
};

export const deleteJobById = async (id) => {
    return await Job.findByIdAndDelete(id).exec();
};

export const updateJobById = async (id, updateData) => {
    return await Job.findByIdAndUpdate(
        id, 
        updateData, 
        { new: true }
    ).exec();
};


export const userUpdateJobById = async (id, updateData) => {
    return await Job.findByIdAndUpdate(
        id, 
        updateData, 
        { new: true }
    ).exec();
};



/*
// Remove or simplify userMilestoneUpdateJobById since we're handling in service
// Or keep it simple like this:
export const userMilestoneUpdateJobById = async (id, updateData) => {
    return await Job.findByIdAndUpdate(
        id, 
        { milestone: updateData.milestone, updatedAt: new Date() }, 
        { new: true }
    ).exec();
};*/