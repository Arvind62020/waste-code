import mongoose from "mongoose";

const milestoneSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true
    },
    mile: {
        type: String,
        required: true,
        minlength: 3
    },
    status: {
        type: Boolean,
        default: false
    }
}, { _id: false }); // optional

export default milestoneSchema;
