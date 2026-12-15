export interface Registration {
  fullName: string; dateOfBirth: string; email: string; city: string; country: string; phone: string
  grade: string; currentSchool: string; usedAITools: string; aiExperience: string; motivation: string; problemSolving: string
  reliableInternet: string; programCommitment: string; additionalInformation: string
  acceptProgramEmails: boolean; subscribeNewsletter: boolean
}

export type SubmitResult = 'ok' | 'duplicate' | 'failed'

export async function submitRegistration(r: Registration): Promise<SubmitResult> {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return 'failed'
  try {
    const { createClient } = await import('@supabase/supabase-js')
    const { data, error } = await createClient(url, key).rpc('submit_registration', {
      p_full_name: r.fullName.trim(),
      p_date_of_birth: r.dateOfBirth,
      p_email: r.email.trim().toLowerCase(),
      p_city: r.city.trim(),
      p_country: r.country,
      p_phone: r.phone,
      p_education_level: r.grade,
      p_current_school: r.currentSchool.trim(),
      p_used_ai_tools: r.usedAITools,
      p_motivation: r.motivation.trim(),
      p_problem_solving: r.problemSolving.trim(),
      p_reliable_internet: r.reliableInternet,
      p_program_commitment: r.programCommitment,
      p_ai_experience: r.usedAITools === 'yes' ? r.aiExperience.trim() : null,
      p_additional_information: r.additionalInformation.trim() || null,
      p_accept_program_emails: r.acceptProgramEmails,
      p_subscribe_newsletter: r.subscribeNewsletter,
    })
    const result = data as { success?: boolean; error?: string } | null
    if (!error && result?.success) return 'ok'
    return /already|duplicate|exist/i.test(error?.message ?? result?.error ?? '') ? 'duplicate' : 'failed'
  } catch {
    return 'failed'
  }
}
