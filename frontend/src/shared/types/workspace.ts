import type { UserRole } from '@/shared/api/types';

export type MemberStatus = 'ACTIVE' | 'ON_LEAVE' | 'INVITED';

export interface OrganizationRecord {
  id: string;
  name: string;
  slug: string;
  industry: string;
  website: string;
  location: string;
  size: string;
  description: string;
  allowPublicCareers: boolean;
  requireDailyReports: boolean;
  autoApproveExtensions: boolean;
  createdAt: string;
}

export interface DepartmentRecord {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  headMemberId?: string;
}

export interface WorkforceMember {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  departmentId?: string;
  designation: string;
  reportsToId?: string; // Senior / Manager member ID
  status: MemberStatus;
  joinedAt: string;
}

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';

export interface ProjectRecord {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  description: string;
  departmentId?: string;
  managerId?: string;
  status: ProjectStatus;
  deadline: string;
  createdAt: string;
}

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

export interface TaskRecord {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description: string;
  assignedToId: string;
  assignedById: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
}

export type WorkReportStatus = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface WorkReportRecord {
  id: string;
  organizationId: string;
  employeeId: string;
  reviewerId?: string; // Senior / Manager ID
  projectId?: string;
  date: string;
  hoursWorked: number;
  summary: string;
  completedTasks: string;
  blockers: string;
  nextPlan: string;
  status: WorkReportStatus;
  reviewerComment?: string;
  reviewedAt?: string;
  createdAt: string;
}

export type WorkRequestType = 'DEADLINE_EXTENSION' | 'BLOCKER_ESCALATION' | 'LEAVE_REQUEST';
export type WorkRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface WorkRequestRecord {
  id: string;
  organizationId: string;
  requesterId: string;
  approverId?: string;
  type: WorkRequestType;
  title: string;
  reason: string;
  requestedDate?: string;
  status: WorkRequestStatus;
  decisionNote?: string;
  createdAt: string;
}

export type EmploymentType = 'Full-Time' | 'Internship' | 'Contract';
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export interface JobPostingRecord {
  id: string;
  organizationId: string;
  organizationName: string;
  title: string;
  department: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryRange: string;
  experienceLevel: string;
  skills: string[];
  description: string;
  isOpen: boolean;
  postedById: string;
  createdAt: string;
}

export interface CandidateProfileRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  college: string;
  degree: string;
  graduationYear: string;
  skills: string[];
  resumeUrl: string;
  bio: string;
}

export type ApplicationStatus =
  | 'APPLIED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'OFFERED'
  | 'REJECTED';

export interface JobApplicationRecord {
  id: string;
  jobId: string;
  organizationId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  phone: string;
  college: string;
  skills: string[];
  resumeUrl: string;
  coverLetter: string;
  status: ApplicationStatus;
  hrNotes?: string;
  history?: { status: ApplicationStatus; at: string; note?: string }[];
  appliedAt: string;
}

export type InterviewMode = 'VIRTUAL' | 'IN_PERSON';
export type InterviewStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface InterviewRecord {
  id: string;
  applicationId: string;
  organizationId: string;
  jobId: string;
  candidateId: string;
  scheduledById: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  mode: InterviewMode;
  meetingLink: string;
  locationOrPlatform: string;
  interviewerName: string;
  notes: string;
  emailNotified: boolean;
  status: InterviewStatus;
  createdAt: string;
}

export interface ConversationMessage {
  id: string;
  threadId: string;
  organizationId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  body: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientUserId: string;
  organizationId?: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  organizationId: string;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export type ProfileBadgeType = 'OPEN_TO_WORK' | 'HIRING' | 'MENTOR' | 'VERIFIED';

export interface ProfileExperienceItem {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export interface ProfileEducationItem {
  degree: string;
  institution: string;
  year: string;
}

export interface PublicProfileRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  headline: string;
  category: 'STUDENT' | 'DEVELOPER' | 'HR_RECRUITER' | 'MANAGER';
  currentCompanyOrCollege: string;
  location: string;
  badge: ProfileBadgeType;
  about: string;
  skills: string[];
  experience: ProfileExperienceItem[];
  education: ProfileEducationItem[];
  portfolioUrl?: string;
  githubUrl?: string;
  connectionsCount: number;
}

export interface WorkspaceStoreState {
  organizations: OrganizationRecord[];
  departments: DepartmentRecord[];
  members: WorkforceMember[];
  projects: ProjectRecord[];
  tasks: TaskRecord[];
  workReports: WorkReportRecord[];
  workRequests: WorkRequestRecord[];
  jobs: JobPostingRecord[];
  candidateProfiles: CandidateProfileRecord[];
  publicProfiles: PublicProfileRecord[];
  connectedProfileIds: string[];
  applications: JobApplicationRecord[];
  interviews: InterviewRecord[];
  messages: ConversationMessage[];
  notifications: NotificationItem[];
  auditLogs: AuditLogRecord[];
}
