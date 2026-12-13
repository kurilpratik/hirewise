/**
 * Generate skills required from the job description and save it to the Job document.
 * Safe for in-process background call. Handles status updates on the job doc.
 *
 * On failure the job's existing requiredSkills are left untouched and the
 * failure is recorded in skillGenerationStatus / skillGenerationError.
 */
import Job from "../../models/job.model.js";
import { extractJobSkills } from "./skillExtractionService.js";
import { rankSkills } from "./topSkillExtractionService.js";

export async function generateAndSaveSkillsJob(jobId, context = {}) {
  // Fill in anything the caller did not pass from the stored job, so the
  // generate-skills route works with an empty body.
  const job = await Job.findById(jobId)
    .select("title company description location experience")
    .lean()
    .exec();
  if (!job) {
    return { success: false, error: new Error(`Job ${jobId} not found`) };
  }
  const ctx = {
    title: context.title || job.title,
    company: context.company || job.company,
    description: context.description || job.description,
    location: context.location || job.location,
    experience: context.experience || job.experience,
  };

  await Job.findByIdAndUpdate(jobId, {
    skillGenerationStatus: "processing",
    skillGenerationError: null,
  }).exec();

  try {
    const { skills, topSkill: aiTop } = await extractJobSkills(ctx, {
      min: 6,
      max: 10,
    });
    const topSkill = aiTop || rankSkills(skills, ctx);

    await Job.findByIdAndUpdate(
      jobId,
      {
        requiredSkills: skills,
        topSkill: topSkill || null,
        skillsGenerated: true,
        skillGenerationStatus: "done",
        skillGenerationError: null,
      },
      { new: true },
    ).exec();

    return { success: true, skills, topSkill };
  } catch (err) {
    console.error(
      "Skill generation failed for job",
      jobId,
      err?.message || err,
    );
    await Job.findByIdAndUpdate(jobId, {
      skillGenerationStatus: "failed",
      skillGenerationError: err?.message || String(err),
    }).exec();
    return { success: false, error: err };
  }
}
