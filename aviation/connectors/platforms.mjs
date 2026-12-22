// Server only. Rows must be obtained under the host's existing permissions.
import catalogue from './catalogue.json' with {type:'json'}
export const homes = Object.freeze({unipathway:'PK', skillfinch:'UK', aldermere:'UK', traindirekt:'DE'})
export const version = catalogue.version
export function requireThat(value) { if (!value) throw Error('Unavailable') }
export function course(id) {
  const found = catalogue.courses.find(c => c.courseId === id)
  requireThat(found)
  return structuredClone(found)
}
export function uuid(x) {
  return typeof x === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(x)
}
export function sameKeys(obj, keys) {
  requireThat(obj && Object.getPrototypeOf(obj) === Object.prototype &&
    Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj,k)))
}

// Explicit mapping, including the native programme, person and enrolment.
// Never infer an institution from a public brand, referral URL or email.
export function checkEnrolment(home, map, row) {
  requireThat(Object.hasOwn(homes,home) && row &&
    ['institution','learner','programme','enrolment'].every(k=>typeof map[k]==='string' && map[k].trim()))
  switch(home) {
    case 'unipathway':
    case 'traindirekt':
      // student_enrolments.status is text. Require a locally approved allow-list.
      requireThat(row.tenant_id===map.institution && row.student_id===map.learner &&
        row.programme_id===map.programme && row.id===map.enrolment && !row.completed_at &&
        typeof row.status==='string' && row.status.length && Array.isArray(map.activeStatuses) &&
        map.activeStatuses.includes(row.status))
      break
    case 'skillfinch':
      requireThat(row.organisation_id===map.institution && row.user_id===map.learner &&
        row.course_id===map.programme && row.id===map.enrolment &&
        ['assigned','in_progress'].includes(row.status) && !row.completed_at)
      break
    case 'aldermere': {
      const {cohort,member}=row
      requireThat(cohort?.institution===map.institution && cohort.programme===map.programme &&
        cohort.closed===false && cohort.id===map.enrolment && member?.active===true &&
        member.cohort===cohort.id && member.person===map.learner &&
        typeof map.learnerRole==='string' && map.learnerRole.length && member.role===map.learnerRole)
      break
    }
  }
}

// A revealed scenario is a candidate for observation only. Exclude answers,
// orals, account IDs, rosters, flight data and notes from the exported summary.
export function scenarioSummary(record, controlledRef, digest) {
  requireThat(record?.revealed===true && typeof record.response==='string' &&
    record.response.trim() && Number.isSafeInteger(record.at) && record.at>0 &&
    uuid(controlledRef) && typeof digest==='string' && /^[a-f0-9]{64}$/.test(digest))
  return {attemptRef:controlledRef, evidenceDigest:digest, source:'synthetic-scenario'}
}
