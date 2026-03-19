import { z } from 'zod';



// Define milestone schema separately for reusability
const milestoneSchemas = z.object({
    id: z.number({
        required_error: "Milestone ID is required",
        invalid_type_error: "Milestone ID must be a number"
    })
    .int({ message: "Milestone ID must be an integer" })
    .positive({ message: "Milestone ID must be positive" }),
    
    mile: z.string({
        required_error: "Milestone description is required",
        invalid_type_error: "Milestone description must be a string"
    })
    .min(3, { message: "Milestone description must be at least 3 characters long" })
    .max(500, { message: "Milestone description cannot exceed 500 characters" })
    .trim(),
    
    status: z.boolean({
        required_error: "Milestone status is required",
        invalid_type_error: "Milestone status must be true or false"
    })
    .default(false)
}).strict();




export const zodJobSchema = z.object({
    title: z.string({
        required_error: "Job title is required",
        invalid_type_error: "Job title must be a string"
    })
    .min(5, { message: "Job title must be at least 5 characters long" })
    .max(100, { message: "Job title cannot exceed 100 characters" })
    .trim(),
    
    description: z.string({
        required_error: "Job description is required",
        invalid_type_error: "Job description must be a string"
    })
    .min(10, { message: "Job description must be at least 10 characters long" })
    .max(1000, { message: "Job description cannot exceed 1000 characters" })
    .trim(),

    targetDate: z.string()
        .optional()
        .default("")
        .refine(
            (dateStr) => {
                // Allow empty string
                if (!dateStr || dateStr.trim() === "") {
                    return true;
                }
                // If provided, validate it's a valid future date
                const date = new Date(dateStr);
                return !isNaN(date.getTime()) && date > new Date();
            },
            {
                message: "targetDate must be empty or a valid future date (YYYY-MM-DD format)"
            }
        ),


    
 milestone: z.array(milestoneSchemas, {
        required_error: "Milestone must be an array",
        invalid_type_error: "Milestone must be an array of objects"
    })
    .min(0, { message: "Milestone array cannot be negative" })
    .max(20, { message: "Cannot have more than 20 milestones" })
    .optional()
    .default([])
    .refine(
        (milestones) => {
            // Ensure milestone IDs are unique
            const ids = milestones.map(m => m.id);
            return new Set(ids).size === ids.length;
        },
        {
            message: "Milestone IDs must be unique",
            path: ["milestone"]
        }
    )
    .refine(
        (milestones) => {
            // Ensure milestone IDs are sequential if provided
            if (milestones.length === 0) return true;
            const sortedIds = milestones.map(m => m.id).sort((a, b) => a - b);
            return sortedIds[0] === 1 && 
                   sortedIds[sortedIds.length - 1] === sortedIds.length;
        },
        {
            message: "Milestone IDs should start from 1 and be sequential",
            path: ["milestone"]
        }
    )
}).strict();


// Optional: Export milestone schema separately if needed elsewhere
export { milestoneSchemas };

