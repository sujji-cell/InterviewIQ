import mongoose from "mongoose";

const testCaseSchema = new mongoose.Schema(
    {
        id: { type: Number, required: true },
        displayInput: { type: String, required: true },
        stdin: { type: String, required: true },
        expectedOutput: { type: String, required: true },
        isHidden: { type: Boolean, default: false },
    },
    { _id: false }
);

const exampleSchema = new mongoose.Schema(
    {
        input: { type: String, required: true },
        output: { type: String, required: true },
        explanation: { type: String, required: true },
    },
    { _id: false }
);

const codingQuestionSchema = new mongoose.Schema(
    {
        slug: { type: String, required: true, unique: true },
        title: { type: String, required: true },
        difficulty: {
            type: String,
            enum: ["Easy", "Easy-Medium", "Medium"],
            required: true,
        },
        topic: { type: String, required: true },
        description: { type: String, required: true },
        inputFormat: { type: String, required: true },
        outputFormat: { type: String, required: true },
        constraints: [{ type: String }],
        examples: [exampleSchema],
        starterCode: {
            javascript: { type: String, required: true },
            python: { type: String, required: true },
            java: { type: String, required: true },
            cpp: { type: String, required: true },
        },
        testCases: [testCaseSchema],
    },
    { timestamps: true }
);

const CodingQuestion = mongoose.model("CodingQuestion", codingQuestionSchema);

export default CodingQuestion;
