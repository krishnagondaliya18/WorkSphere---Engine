import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  WorkspaceStoreState,
  OrganizationRecord,
  DepartmentRecord,
  WorkforceMember,
  ProjectRecord,
  ProjectStatus,
  TaskRecord,
  TaskPriority,
  TaskStatus,
  WorkReportRecord,
  WorkReportStatus,
  WorkRequestRecord,
  WorkRequestType,
  WorkRequestStatus,
  JobPostingRecord,
  EmploymentType,
  WorkMode,
  CandidateProfileRecord,
  JobApplicationRecord,
  ApplicationStatus,
  InterviewRecord,
  InterviewMode,
  InterviewStatus,
  ConversationMessage,
} from '@/shared/types/workspace';
import type { UserRole } from '@/shared/api/types';
import { INITIAL_WORKSPACE_STATE } from './seedData';
import { slugifyOrganization, upsertLocalUserAccount } from '@/shared/api/localAuthFallback';
import { useAuth } from '@/shared/hooks/useAuth';

const STORAGE_KEY = 'worksphere_platform_state_v1';

function uid(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function mergeMissingById<T extends { id: string }>(
  existing: T[] | undefined,
  seeded: T[]
): T[] {
  const list = Array.isArray(existing) ? existing : [];
  const seen = new Set(list.map((item) => item.id));
  const additions = seeded.filter((item) => !seen.has(item.id));
  return [...list, ...additions];
}

function loadInitialState(): WorkspaceStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceStoreState>;
      if (parsed && Array.isArray(parsed.organizations)) {
        return {
          ...INITIAL_WORKSPACE_STATE,
          ...parsed,
          organizations: mergeMissingById(
            parsed.organizations,
            INITIAL_WORKSPACE_STATE.organizations
          ),
          jobs: mergeMissingById(parsed.jobs, INITIAL_WORKSPACE_STATE.jobs),
          publicProfiles: mergeMissingById(
            parsed.publicProfiles,
            INITIAL_WORKSPACE_STATE.publicProfiles
          ),
          connectedProfileIds: Array.isArray(parsed.connectedProfileIds)
            ? parsed.connectedProfileIds
            : INITIAL_WORKSPACE_STATE.connectedProfileIds,
        };
      }
    }
  } catch {
    // ignore corrupt storage and fall back to seed
  }
  return INITIAL_WORKSPACE_STATE;
}

interface AddMemberInput {
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  departmentId?: string;
  designation: string;
  reportsToId?: string;
}

interface WorkspaceContextValue {
  state: WorkspaceStoreState;
  updateOrganization: (orgId: string, updates: Partial<OrganizationRecord>) => void;
  populateSampleDataForOrg: (orgId: string, orgName: string, ownerId: string) => void;
  addDepartment: (input: {
    organizationId: string;
    name: string;
    description: string;
    headMemberId?: string;
  }) => void;
  deleteDepartment: (deptId: string) => void;
  addWorkforceMember: (input: AddMemberInput) => WorkforceMember;
  updateWorkforceMember: (memberId: string, updates: Partial<WorkforceMember>) => void;
  removeWorkforceMember: (memberId: string) => void;
  addProject: (input: {
    organizationId: string;
    name: string;
    code: string;
    description: string;
    departmentId?: string;
    managerId?: string;
    deadline: string;
  }) => void;
  updateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  addTask: (input: {
    organizationId: string;
    projectId: string;
    title: string;
    description: string;
    assignedToId: string;
    assignedById: string;
    priority: TaskPriority;
    dueDate: string;
  }) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  submitWorkReport: (input: {
    organizationId: string;
    employeeId: string;
    projectId?: string;
    date: string;
    hoursWorked: number;
    summary: string;
    completedTasks: string;
    blockers: string;
    nextPlan: string;
  }) => void;
  reviewWorkReport: (
    reportId: string,
    status: WorkReportStatus,
    comment: string
  ) => void;
  submitWorkRequest: (input: {
    organizationId: string;
    requesterId: string;
    type: WorkRequestType;
    title: string;
    reason: string;
    requestedDate?: string;
  }) => void;
  reviewWorkRequest: (
    requestId: string,
    status: WorkRequestStatus,
    decisionNote: string
  ) => void;
  addJobPosting: (input: {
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
    postedById: string;
  }) => void;
  toggleJobStatus: (jobId: string) => void;
  deleteJobPosting: (jobId: string) => void;
  upsertCandidateProfile: (profile: CandidateProfileRecord) => void;
  submitJobApplication: (input: {
    job: JobPostingRecord;
    candidate: CandidateProfileRecord;
    coverLetter: string;
  }) => JobApplicationRecord;
  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    hrNotes?: string
  ) => void;
  scheduleInterview: (input: {
    application: JobApplicationRecord;
    jobTitle: string;
    scheduledById: string;
    title: string;
    date: string;
    time: string;
    durationMinutes: number;
    mode: InterviewMode;
    meetingLink?: string;
    locationOrPlatform: string;
    interviewerName: string;
    notes: string;
  }) => InterviewRecord;
  updateInterviewStatus: (interviewId: string, status: InterviewStatus) => void;
  sendMessage: (input: {
    threadId: string;
    organizationId: string;
    senderId: string;
    senderName: string;
    senderRole: string;
    recipientUserId?: string;
    body: string;
  }) => void;
  hireApplicantAsEmployee: (input: {
    application: JobApplicationRecord;
    designation: string;
    departmentId?: string;
    reportsToId?: string;
    password: string;
  }) => WorkforceMember;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  toggleConnectProfile: (profileId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<WorkspaceStoreState>(loadInitialState);
  const { user, activeOrganization } = useAuth();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Automatically initialize workspace data whenever a newly registered organization or owner logs in
  useEffect(() => {
    if (!user || !activeOrganization) return;

    setState((prev) => {
      const orgExists = prev.organizations.some(
        (o) => o.id === activeOrganization.organizationId
      );
      const memberExists = prev.members.some(
        (m) =>
          m.organizationId === activeOrganization.organizationId &&
          (m.id === user.id || m.email.toLowerCase() === user.email.toLowerCase())
      );

      if (orgExists && memberExists) return prev;

      const nextOrgs = orgExists
        ? prev.organizations
        : [
            ...prev.organizations,
            {
              id: activeOrganization.organizationId,
              name: activeOrganization.organizationName,
              slug:
                activeOrganization.slug ||
                slugifyOrganization(activeOrganization.organizationName),
              industry: 'Technology & Operations',
              website: '',
              location: 'India',
              size: '1-50 Employees',
              description: `${activeOrganization.organizationName} company workspace on WorkSphere.`,
              allowPublicCareers: true,
              requireDailyReports: true,
              autoApproveExtensions: false,
              createdAt: new Date().toISOString(),
            },
          ];

      const hasOrgDepts = prev.departments.some(
        (d) => d.organizationId === activeOrganization.organizationId
      );
      const defaultDeptId = uid('dept');
      const nextDepts = hasOrgDepts
        ? prev.departments
        : [
            ...prev.departments,
            {
              id: defaultDeptId,
              organizationId: activeOrganization.organizationId,
              name: 'Engineering & Operations',
              description: 'Primary delivery, engineering, and workforce operations team.',
              headMemberId: user.id,
            },
          ];

      const nextMembers = memberExists
        ? prev.members
        : [
            ...prev.members,
            {
              id: user.id,
              organizationId: activeOrganization.organizationId,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              role: activeOrganization.role || user.roles[0] || 'ROLE_COMPANY_OWNER',
              departmentId: hasOrgDepts
                ? prev.departments.find(
                    (d) => d.organizationId === activeOrganization.organizationId
                  )?.id
                : defaultDeptId,
              designation:
                activeOrganization.role === 'ROLE_COMPANY_OWNER'
                  ? 'Company Owner'
                  : activeOrganization.role === 'ROLE_HR_MANAGER'
                  ? 'HR Manager'
                  : activeOrganization.role === 'ROLE_PROJECT_MANAGER'
                  ? 'Project Manager'
                  : 'Team Member',
              status: 'ACTIVE' as const,
              joinedAt: new Date().toISOString().split('T')[0],
            },
          ];

      const nextAuditLogs = orgExists
        ? prev.auditLogs
        : [
            {
              id: uid('aud'),
              organizationId: activeOrganization.organizationId,
              actorName: `${user.firstName} ${user.lastName}`,
              actorRole: 'Company Owner',
              action: 'WORKSPACE_CREATED',
              target: activeOrganization.organizationName,
              details: 'Initialized private organization workspace and default department.',
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ];

      return {
        ...prev,
        organizations: nextOrgs,
        departments: nextDepts,
        members: nextMembers,
        auditLogs: nextAuditLogs,
      };
    });
  }, [user, activeOrganization]);

  const actorInfo = useCallback(
    (fallbackName = 'System', fallbackRole = 'Workspace') => ({
      name: user ? `${user.firstName} ${user.lastName}` : fallbackName,
      role: activeOrganization?.role?.replace('ROLE_', '').replace(/_/g, ' ') || fallbackRole,
    }),
    [user, activeOrganization]
  );

  const updateOrganization = useCallback(
    (orgId: string, updates: Partial<OrganizationRecord>) => {
      const actor = actorInfo();
      setState((prev) => ({
        ...prev,
        organizations: prev.organizations.map((org) =>
          org.id === orgId ? { ...org, ...updates } : org
        ),
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: orgId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'ORGANIZATION_UPDATED',
            target: updates.name || 'Company Workspace',
            details: 'Updated organization profile or workspace preferences.',
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },
    [actorInfo]
  );

  const populateSampleDataForOrg = useCallback(
    (orgId: string, orgName: string, ownerId: string) => {
      const deptEngId = uid('dept');
      const deptHrId = uid('dept');
      const hrId = uid('usr-hr');
      const pmId = uid('usr-pm');
      const emp1Id = uid('usr-emp');
      const emp2Id = uid('usr-emp');
      const projId = uid('proj');

      const slug = slugifyOrganization(orgName);
      const hrEmail = `hr@${slug}.demo`;
      const pmEmail = `manager@${slug}.demo`;
      const emp1Email = `employee@${slug}.demo`;
      const emp2Email = `junior@${slug}.demo`;

      // Sync demo passwords so owner can test signing in as HR / Manager / Employee
      upsertLocalUserAccount({
        id: hrId,
        email: hrEmail,
        firstName: 'Priya',
        lastName: 'Patel',
        password: 'Password@123',
        role: 'ROLE_HR_MANAGER',
        organizationId: orgId,
        organizationName: orgName,
      });
      upsertLocalUserAccount({
        id: pmId,
        email: pmEmail,
        firstName: 'Rohan',
        lastName: 'Mehta',
        password: 'Password@123',
        role: 'ROLE_PROJECT_MANAGER',
        organizationId: orgId,
        organizationName: orgName,
      });
      upsertLocalUserAccount({
        id: emp1Id,
        email: emp1Email,
        firstName: 'Aarav',
        lastName: 'Shah',
        password: 'Password@123',
        role: 'ROLE_EMPLOYEE',
        organizationId: orgId,
        organizationName: orgName,
      });
      upsertLocalUserAccount({
        id: emp2Id,
        email: emp2Email,
        firstName: 'Diya',
        lastName: 'Verma',
        password: 'Password@123',
        role: 'ROLE_EMPLOYEE',
        organizationId: orgId,
        organizationName: orgName,
      });

      const today = new Date().toISOString().split('T')[0];

      setState((prev) => ({
        ...prev,
        departments: [
          ...prev.departments,
          {
            id: deptEngId,
            organizationId: orgId,
            name: 'Product Engineering',
            description: 'Software delivery, APIs, and frontend engineering.',
            headMemberId: pmId,
          },
          {
            id: deptHrId,
            organizationId: orgId,
            name: 'Talent & HR',
            description: 'Hiring, student internships, and team onboarding.',
            headMemberId: hrId,
          },
        ],
        members: [
          ...prev.members,
          {
            id: hrId,
            organizationId: orgId,
            firstName: 'Priya',
            lastName: 'Patel',
            email: hrEmail,
            role: 'ROLE_HR_MANAGER',
            departmentId: deptHrId,
            designation: 'HR Manager',
            reportsToId: ownerId,
            status: 'ACTIVE',
            joinedAt: today,
          },
          {
            id: pmId,
            organizationId: orgId,
            firstName: 'Rohan',
            lastName: 'Mehta',
            email: pmEmail,
            role: 'ROLE_PROJECT_MANAGER',
            departmentId: deptEngId,
            designation: 'Senior Engineering Lead',
            reportsToId: ownerId,
            status: 'ACTIVE',
            joinedAt: today,
          },
          {
            id: emp1Id,
            organizationId: orgId,
            firstName: 'Aarav',
            lastName: 'Shah',
            email: emp1Email,
            role: 'ROLE_EMPLOYEE',
            departmentId: deptEngId,
            designation: 'Software Developer',
            reportsToId: pmId,
            status: 'ACTIVE',
            joinedAt: today,
          },
          {
            id: emp2Id,
            organizationId: orgId,
            firstName: 'Diya',
            lastName: 'Verma',
            email: emp2Email,
            role: 'ROLE_EMPLOYEE',
            departmentId: deptEngId,
            designation: 'Junior QA Engineer',
            reportsToId: pmId,
            status: 'ACTIVE',
            joinedAt: today,
          },
        ],
        projects: [
          ...prev.projects,
          {
            id: projId,
            organizationId: orgId,
            name: `${orgName} Core Platform`,
            code: 'CORE-01',
            description: 'Main client delivery milestone for Q4.',
            departmentId: deptEngId,
            managerId: pmId,
            status: 'ACTIVE',
            deadline: '2026-12-31',
            createdAt: new Date().toISOString(),
          },
        ],
        tasks: [
          ...prev.tasks,
          {
            id: uid('task'),
            organizationId: orgId,
            projectId: projId,
            title: 'Build client reporting export module',
            description: 'Add structured daily status export and manager approval view.',
            assignedToId: emp1Id,
            assignedById: pmId,
            priority: 'HIGH',
            status: 'IN_PROGRESS',
            dueDate: '2026-12-22',
            createdAt: new Date().toISOString(),
          },
          {
            id: uid('task'),
            organizationId: orgId,
            projectId: projId,
            title: 'Verify candidate application & interview flow',
            description: 'Test virtual meeting link generation and email templates.',
            assignedToId: emp2Id,
            assignedById: pmId,
            priority: 'MEDIUM',
            status: 'TODO',
            dueDate: '2026-12-25',
            createdAt: new Date().toISOString(),
          },
        ],
        workReports: [
          ...prev.workReports,
          {
            id: uid('rep'),
            organizationId: orgId,
            employeeId: emp1Id,
            reviewerId: pmId,
            projectId: projId,
            date: today,
            hoursWorked: 8,
            summary: 'Implemented core reporting module and pushed initial PR for senior review.',
            completedTasks: 'Finished dashboard filters and validation checks.',
            blockers: 'None',
            nextPlan: 'Write end-to-end integration test cases.',
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          },
        ],
        jobs: [
          ...prev.jobs,
          {
            id: uid('job'),
            organizationId: orgId,
            organizationName: orgName,
            title: 'Software Developer Intern (Full-Stack)',
            department: 'Product Engineering',
            location: 'Remote / India',
            workMode: 'Hybrid',
            employmentType: 'Internship',
            salaryRange: '₹20,000 – ₹30,000 / month',
            experienceLevel: 'Students / Freshers',
            skills: ['Java', 'React', 'TypeScript', 'SQL'],
            description: `Join ${orgName} to build enterprise software products with senior mentorship and full-time conversion opportunity.`,
            isOpen: true,
            postedById: hrId,
            createdAt: new Date().toISOString(),
          },
        ],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: orgId,
            actorName: user ? `${user.firstName} ${user.lastName}` : 'Company Owner',
            actorRole: 'Company Owner',
            action: 'SAMPLE_TEAM_LOADED',
            target: orgName,
            details: 'Loaded starter HR, Project Manager, Junior Engineers, Project, Tasks, and Career Opening.',
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },
    [user]
  );

  const addDepartment = useCallback(
    (input: {
      organizationId: string;
      name: string;
      description: string;
      headMemberId?: string;
    }) => {
      const actor = actorInfo();
      const dept: DepartmentRecord = {
        id: uid('dept'),
        ...input,
      };
      setState((prev) => ({
        ...prev,
        departments: [...prev.departments, dept],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: input.organizationId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'DEPARTMENT_CREATED',
            target: input.name,
            details: input.description || 'Created new department.',
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },
    [actorInfo]
  );

  const deleteDepartment = useCallback((deptId: string) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d.id !== deptId),
    }));
  }, []);

  const addWorkforceMember = useCallback(
    (input: AddMemberInput): WorkforceMember => {
      const actor = actorInfo();
      const memberId = uid('usr');
      const org = state.organizations.find((o) => o.id === input.organizationId);

      // Provision login credentials so this member can immediately sign in via /login
      upsertLocalUserAccount({
        id: memberId,
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        password: input.password || 'Password@123',
        role: input.role,
        organizationId: input.organizationId,
        organizationName: org?.name || 'Company Workspace',
      });

      const member: WorkforceMember = {
        id: memberId,
        organizationId: input.organizationId,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim().toLowerCase(),
        role: input.role,
        departmentId: input.departmentId,
        designation: input.designation.trim(),
        reportsToId: input.reportsToId,
        status: 'ACTIVE',
        joinedAt: new Date().toISOString().split('T')[0],
      };

      setState((prev) => ({
        ...prev,
        members: [...prev.members, member],
        notifications: [
          {
            id: uid('notif'),
            recipientUserId: memberId,
            organizationId: input.organizationId,
            title: `Welcome to ${org?.name || 'WorkSphere'}`,
            message: `Your account was provisioned as ${input.designation} (${input.role.replace('ROLE_', '')}).`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: input.organizationId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'MEMBER_PROVISIONED',
            target: `${member.firstName} ${member.lastName} (${member.email})`,
            details: `Added as ${member.role.replace('ROLE_', '')} — ${member.designation}.`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));

      return member;
    },
    [actorInfo, state.organizations]
  );

  const updateWorkforceMember = useCallback(
    (memberId: string, updates: Partial<WorkforceMember>) => {
      const actor = actorInfo();
      setState((prev) => {
        const target = prev.members.find((m) => m.id === memberId);
        if (!target) return prev;
        const org = prev.organizations.find((o) => o.id === target.organizationId);
        if (updates.role) {
          upsertLocalUserAccount({
            id: target.id,
            email: target.email,
            firstName: updates.firstName || target.firstName,
            lastName: updates.lastName || target.lastName,
            password: '',
            role: updates.role,
            organizationId: target.organizationId,
            organizationName: org?.name,
            replaceRole: true,
          });
        }
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === memberId ? { ...m, ...updates } : m
          ),
          auditLogs: [
            {
              id: uid('aud'),
              organizationId: target.organizationId,
              actorName: actor.name,
              actorRole: actor.role,
              action: 'MEMBER_UPDATED',
              target: `${target.firstName} ${target.lastName}`,
              details: 'Updated member role, reporting hierarchy, or status.',
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [actorInfo]
  );

  const removeWorkforceMember = useCallback((memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== memberId),
    }));
  }, []);

  const addProject = useCallback(
    (input: {
      organizationId: string;
      name: string;
      code: string;
      description: string;
      departmentId?: string;
      managerId?: string;
      deadline: string;
    }) => {
      const actor = actorInfo();
      const project: ProjectRecord = {
        id: uid('proj'),
        ...input,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: input.organizationId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'PROJECT_CREATED',
            target: `${input.name} (${input.code})`,
            details: `Target deadline: ${input.deadline}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },
    [actorInfo]
  );

  const updateProjectStatus = useCallback((projectId: string, status: ProjectStatus) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, status } : p)),
    }));
  }, []);

  const addTask = useCallback(
    (input: {
      organizationId: string;
      projectId: string;
      title: string;
      description: string;
      assignedToId: string;
      assignedById: string;
      priority: TaskPriority;
      dueDate: string;
    }) => {
      const actor = actorInfo();
      const task: TaskRecord = {
        id: uid('task'),
        ...input,
        status: 'TODO',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
        notifications: [
          {
            id: uid('notif'),
            recipientUserId: input.assignedToId,
            organizationId: input.organizationId,
            title: 'New Task Assigned',
            message: `${actor.name} assigned you: "${input.title}" (Due ${input.dueDate}).`,
            link: '/employee/tasks',
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: input.organizationId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'TASK_ASSIGNED',
            target: input.title,
            details: `Priority: ${input.priority} | Due: ${input.dueDate}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },
    [actorInfo]
  );

  const updateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const actor = actorInfo();
      setState((prev) => {
        const task = prev.tasks.find((t) => t.id === taskId);
        if (!task) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
          auditLogs: [
            {
              id: uid('aud'),
              organizationId: task.organizationId,
              actorName: actor.name,
              actorRole: actor.role,
              action: 'TASK_STATUS_CHANGED',
              target: task.title,
              details: `Moved task status to ${status.replace('_', ' ')}.`,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [actorInfo]
  );

  const submitWorkReport = useCallback(
    (input: {
      organizationId: string;
      employeeId: string;
      projectId?: string;
      date: string;
      hoursWorked: number;
      summary: string;
      completedTasks: string;
      blockers: string;
      nextPlan: string;
    }) => {
      const actor = actorInfo();
      setState((prev) => {
        const employee = prev.members.find(
          (m) => m.id === input.employeeId && m.organizationId === input.organizationId
        );
        const project = prev.projects.find((p) => p.id === input.projectId);
        // Route report directly to employee's reporting senior, project manager, or company owner
        const reviewerId =
          employee?.reportsToId ||
          project?.managerId ||
          prev.members.find(
            (m) =>
              m.organizationId === input.organizationId &&
              (m.role === 'ROLE_PROJECT_MANAGER' || m.role === 'ROLE_COMPANY_OWNER') &&
              m.id !== input.employeeId
          )?.id;

        const report: WorkReportRecord = {
          id: uid('rep'),
          ...input,
          reviewerId,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        };

        const notifs = reviewerId
          ? [
              {
                id: uid('notif'),
                recipientUserId: reviewerId,
                organizationId: input.organizationId,
                title: 'New Work Report Submitted',
                message: `${actor.name} submitted a daily work report (${input.hoursWorked}h) for your review.`,
                link: '/manager/work-reports',
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          workReports: [report, ...prev.workReports],
          notifications: notifs,
          auditLogs: [
            {
              id: uid('aud'),
              organizationId: input.organizationId,
              actorName: actor.name,
              actorRole: actor.role,
              action: 'WORK_REPORT_SUBMITTED',
              target: `${input.date} (${input.hoursWorked}h)`,
              details: input.summary,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [actorInfo]
  );

  const reviewWorkReport = useCallback(
    (reportId: string, status: WorkReportStatus, comment: string) => {
      const actor = actorInfo();
      setState((prev) => {
        const rep = prev.workReports.find((r) => r.id === reportId);
        if (!rep) return prev;
        return {
          ...prev,
          workReports: prev.workReports.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status,
                  reviewerComment: comment,
                  reviewedAt: new Date().toISOString(),
                }
              : r
          ),
          notifications: [
            {
              id: uid('notif'),
              recipientUserId: rep.employeeId,
              organizationId: rep.organizationId,
              title: `Work Report ${status === 'APPROVED' ? 'Approved' : 'Feedback'}`,
              message: `${actor.name} marked your ${rep.date} report as ${status.replace('_', ' ')}: "${comment || 'Reviewed'}"`,
              link: '/employee/reports',
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...prev.notifications,
          ],
          auditLogs: [
            {
              id: uid('aud'),
              organizationId: rep.organizationId,
              actorName: actor.name,
              actorRole: actor.role,
              action: 'WORK_REPORT_REVIEWED',
              target: `Report ${rep.date}`,
              details: `Status: ${status} — ${comment}`,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [actorInfo]
  );

  const submitWorkRequest = useCallback(
    (input: {
      organizationId: string;
      requesterId: string;
      type: WorkRequestType;
      title: string;
      reason: string;
      requestedDate?: string;
    }) => {
      const actor = actorInfo();
      setState((prev) => {
        const requester = prev.members.find((m) => m.id === input.requesterId);
        const approverId =
          requester?.reportsToId ||
          prev.members.find(
            (m) =>
              m.organizationId === input.organizationId &&
              m.role === 'ROLE_COMPANY_OWNER' &&
              m.id !== input.requesterId
          )?.id;

        const req: WorkRequestRecord = {
          id: uid('req'),
          ...input,
          approverId,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          workRequests: [req, ...prev.workRequests],
          notifications: approverId
            ? [
                {
                  id: uid('notif'),
                  recipientUserId: approverId,
                  organizationId: input.organizationId,
                  title: 'New Team Request',
                  message: `${actor.name} raised a ${input.type.replace(/_/g, ' ').toLowerCase()}: "${input.title}"`,
                  link: '/manager/requests',
                  read: false,
                  createdAt: new Date().toISOString(),
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [actorInfo]
  );

  const reviewWorkRequest = useCallback(
    (requestId: string, status: WorkRequestStatus, decisionNote: string) => {
      const actor = actorInfo();
      setState((prev) => {
        const req = prev.workRequests.find((r) => r.id === requestId);
        if (!req) return prev;
        return {
          ...prev,
          workRequests: prev.workRequests.map((r) =>
            r.id === requestId ? { ...r, status, decisionNote } : r
          ),
          notifications: [
            {
              id: uid('notif'),
              recipientUserId: req.requesterId,
              organizationId: req.organizationId,
              title: `Request ${status}`,
              message: `${actor.name} ${status.toLowerCase()} "${req.title}".`,
              link: '/employee/requests',
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [actorInfo]
  );

  const addJobPosting = useCallback(
    (input: {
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
      postedById: string;
    }) => {
      const actor = actorInfo();
      const job: JobPostingRecord = {
        id: uid('job'),
        ...input,
        isOpen: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        jobs: [job, ...prev.jobs],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: input.organizationId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'JOB_POSTED',
            target: input.title,
            details: `Published on Public Careers Portal (${input.employmentType}, ${input.workMode}).`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));
    },
    [actorInfo]
  );

  const toggleJobStatus = useCallback((jobId: string) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, isOpen: !j.isOpen } : j)),
    }));
  }, []);

  const deleteJobPosting = useCallback((jobId: string) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.filter((j) => j.id !== jobId),
    }));
  }, []);

  const upsertCandidateProfile = useCallback((profile: CandidateProfileRecord) => {
    setState((prev) => {
      const exists = prev.candidateProfiles.some(
        (c) => c.id === profile.id || c.email.toLowerCase() === profile.email.toLowerCase()
      );
      const pubExists = prev.publicProfiles.some(
        (p) => p.id === profile.id || p.email.toLowerCase() === profile.email.toLowerCase()
      );
      const updatedPublicEntry = {
        id: profile.id,
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        headline: `${profile.degree || 'Student / Candidate'} at ${profile.college || 'University'} • Open to Work`,
        category: 'STUDENT' as const,
        currentCompanyOrCollege: profile.college || 'Candidate',
        location: 'India',
        badge: 'OPEN_TO_WORK' as const,
        about:
          profile.bio ||
          `${profile.firstName} ${profile.lastName} is actively exploring internships and software roles.`,
        skills: profile.skills,
        experience: [],
        education: profile.college
          ? [
              {
                degree: profile.degree || 'Degree',
                institution: profile.college,
                year: profile.graduationYear || '2027',
              },
            ]
          : [],
        portfolioUrl: profile.resumeUrl,
        connectionsCount: 25,
      };

      return {
        ...prev,
        candidateProfiles: exists
          ? prev.candidateProfiles.map((c) =>
              c.id === profile.id || c.email.toLowerCase() === profile.email.toLowerCase()
                ? { ...c, ...profile }
                : c
            )
          : [profile, ...prev.candidateProfiles],
        publicProfiles: pubExists
          ? prev.publicProfiles.map((p) =>
              p.id === profile.id || p.email.toLowerCase() === profile.email.toLowerCase()
                ? { ...p, ...updatedPublicEntry, connectionsCount: p.connectionsCount }
                : p
            )
          : [updatedPublicEntry, ...prev.publicProfiles],
      };
    });
  }, []);

  const submitJobApplication = useCallback(
    (input: {
      job: JobPostingRecord;
      candidate: CandidateProfileRecord;
      coverLetter: string;
    }): JobApplicationRecord => {
      const appId = uid('app');
      const app: JobApplicationRecord = {
        id: appId,
        jobId: input.job.id,
        organizationId: input.job.organizationId,
        candidateId: input.candidate.id,
        candidateName: `${input.candidate.firstName} ${input.candidate.lastName}`.trim(),
        candidateEmail: input.candidate.email,
        phone: input.candidate.phone,
        college: `${input.candidate.college}${input.candidate.degree ? ` (${input.candidate.degree})` : ''}`,
        skills: input.candidate.skills,
        resumeUrl: input.candidate.resumeUrl,
        coverLetter: input.coverLetter,
        status: 'APPLIED',
        appliedAt: new Date().toISOString(),
      };

      setState((prev) => {
        const hrReceivers = prev.members.filter(
          (m) =>
            m.organizationId === input.job.organizationId &&
            (m.role === 'ROLE_HR_MANAGER' || m.role === 'ROLE_COMPANY_OWNER')
        );
        const newNotifs = hrReceivers.map((hr) => ({
          id: uid('notif'),
          recipientUserId: hr.id,
          organizationId: input.job.organizationId,
          title: 'New Job Application',
          message: `${app.candidateName} applied for ${input.job.title}.`,
          link: '/recruiter/applicants',
          read: false,
          createdAt: new Date().toISOString(),
        }));

        const profileExists = prev.candidateProfiles.some((c) => c.id === input.candidate.id);

        return {
          ...prev,
          candidateProfiles: profileExists
            ? prev.candidateProfiles
            : [input.candidate, ...prev.candidateProfiles],
          applications: [app, ...prev.applications],
          notifications: [...newNotifs, ...prev.notifications],
          auditLogs: [
            {
              id: uid('aud'),
              organizationId: input.job.organizationId,
              actorName: app.candidateName,
              actorRole: 'Candidate',
              action: 'APPLICATION_SUBMITTED',
              target: input.job.title,
              details: `${app.candidateName} (${app.candidateEmail}) applied via Careers Portal.`,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });

      return app;
    },
    []
  );

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: ApplicationStatus, hrNotes?: string) => {
      const actor = actorInfo();
      setState((prev) => {
        const app = prev.applications.find((a) => a.id === applicationId);
        if (!app) return prev;
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId
              ? { ...a, status, hrNotes: hrNotes ?? a.hrNotes, history: [...(a.history ?? [{ status: a.status, at: a.appliedAt }]), { status, at: new Date().toISOString(), note: hrNotes }] }
              : a
          ),
          notifications: [
            {
              id: uid('notif'),
              recipientUserId: app.candidateId,
              organizationId: app.organizationId,
              title: 'Application Status Updated',
              message: hrNotes ? `Recruiter replied: ${hrNotes}` : `Your application status changed to ${status.replace(/_/g, ' ')}.`,
              link: '/candidate/applications',
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...prev.notifications,
          ],
          auditLogs: [
            {
              id: uid('aud'),
              organizationId: app.organizationId,
              actorName: actor.name,
              actorRole: actor.role,
              action: 'APPLICATION_STATUS_UPDATED',
              target: app.candidateName,
              details: `Stage updated to ${status}.`,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    [actorInfo]
  );

  const scheduleInterview = useCallback(
    (input: {
      application: JobApplicationRecord;
      jobTitle: string;
      scheduledById: string;
      title: string;
      date: string;
      time: string;
      durationMinutes: number;
      mode: InterviewMode;
      meetingLink?: string;
      locationOrPlatform: string;
      interviewerName: string;
      notes: string;
    }): InterviewRecord => {
      const actor = actorInfo();
      const autoRoomSlug = slugifyOrganization(
        `worksphere-${input.application.candidateName}-${input.date}-${Date.now().toString().slice(-4)}`
      );
      const finalLink =
        input.mode === 'VIRTUAL'
          ? input.meetingLink?.trim() || `https://meet.jit.si/${autoRoomSlug}`
          : '';

      const interview: InterviewRecord = {
        id: uid('int'),
        applicationId: input.application.id,
        organizationId: input.application.organizationId,
        jobId: input.application.jobId,
        candidateId: input.application.candidateId,
        scheduledById: input.scheduledById,
        title: input.title,
        date: input.date,
        time: input.time,
        durationMinutes: input.durationMinutes,
        mode: input.mode,
        meetingLink: finalLink,
        locationOrPlatform: input.locationOrPlatform,
        interviewerName: input.interviewerName,
        notes: input.notes,
        emailNotified: true,
        status: 'SCHEDULED',
        createdAt: new Date().toISOString(),
      };

      const threadId = `app_${input.application.id}`;
      const autoMsgBody =
        input.mode === 'VIRTUAL'
          ? `Interview Scheduled: "${input.title}" for ${input.jobTitle} on ${input.date} at ${input.time} (${input.durationMinutes} mins). Interviewer: ${input.interviewerName}. Virtual Meeting Link: ${finalLink}. ${input.notes}`
          : `Interview Scheduled: "${input.title}" for ${input.jobTitle} on ${input.date} at ${input.time} (${input.durationMinutes} mins) at ${input.locationOrPlatform}. Interviewer: ${input.interviewerName}. ${input.notes}`;

      setState((prev) => ({
        ...prev,
        interviews: [interview, ...prev.interviews],
        applications: prev.applications.map((a) =>
          a.id === input.application.id ? { ...a, status: 'INTERVIEW_SCHEDULED', history: [...(a.history ?? [{ status: a.status, at: a.appliedAt }]), { status: 'INTERVIEW_SCHEDULED' as const, at: new Date().toISOString() }] } : a
        ),
        messages: [
          ...prev.messages,
          {
            id: uid('msg'),
            threadId,
            organizationId: input.application.organizationId,
            senderId: input.scheduledById,
            senderName: `${actor.name} (HR)`,
            senderRole: 'HR Manager',
            body: autoMsgBody,
            createdAt: new Date().toISOString(),
          },
        ],
        notifications: [
          {
            id: uid('notif'),
            recipientUserId: input.application.candidateId,
            organizationId: input.application.organizationId,
            title: 'Interview Scheduled & Email Dispatched',
            message: `${input.title} scheduled on ${input.date} at ${input.time}.`,
            link: '/candidate/interviews',
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: uid('aud'),
            organizationId: input.application.organizationId,
            actorName: actor.name,
            actorRole: actor.role,
            action: 'INTERVIEW_SCHEDULED',
            target: `${input.application.candidateName} (${input.jobTitle})`,
            details: `${input.mode} interview on ${input.date} ${input.time} | Link: ${finalLink || input.locationOrPlatform}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ],
      }));

      return interview;
    },
    [actorInfo]
  );

  const updateInterviewStatus = useCallback((interviewId: string, status: InterviewStatus) => {
    setState((prev) => ({
      ...prev,
      interviews: prev.interviews.map((i) => (i.id === interviewId ? { ...i, status } : i)),
    }));
  }, []);

  const sendMessage = useCallback(
    (input: {
      threadId: string;
      organizationId: string;
      senderId: string;
      senderName: string;
      senderRole: string;
      recipientUserId?: string;
      body: string;
    }) => {
      const msg: ConversationMessage = {
        id: uid('msg'),
        threadId: input.threadId,
        organizationId: input.organizationId,
        senderId: input.senderId,
        senderName: input.senderName,
        senderRole: input.senderRole,
        body: input.body.trim(),
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, msg],
        notifications: input.recipientUserId
          ? [
              {
                id: uid('notif'),
                recipientUserId: input.recipientUserId,
                organizationId: input.organizationId,
                title: `New Message from ${input.senderName}`,
                message: input.body.trim().slice(0, 90),
                link:
                  input.senderRole === 'Candidate'
                    ? '/recruiter/applicants'
                    : '/candidate/messages',
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      }));
    },
    []
  );

  const hireApplicantAsEmployee = useCallback(
    (input: {
      application: JobApplicationRecord;
      designation: string;
      departmentId?: string;
      reportsToId?: string;
      password: string;
    }): WorkforceMember => {
      const nameParts = input.application.candidateName.trim().split(/\s+/);
      const firstName = nameParts[0] || 'New';
      const lastName = nameParts.slice(1).join(' ') || 'Hire';

      const newMember = addWorkforceMember({
        organizationId: input.application.organizationId,
        firstName,
        lastName,
        email: input.application.candidateEmail,
        password: input.password || 'Password@123',
        role: 'ROLE_EMPLOYEE',
        departmentId: input.departmentId,
        designation: input.designation,
        reportsToId: input.reportsToId,
      });

      updateApplicationStatus(
        input.application.id,
        'OFFERED',
        `Hired and onboarded as ${input.designation}`
      );

      return newMember;
    },
    [addWorkforceMember, updateApplicationStatus]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientUserId === userId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const toggleConnectProfile = useCallback((profileId: string) => {
    setState((prev) => {
      const isConnected = prev.connectedProfileIds.includes(profileId);
      return {
        ...prev,
        connectedProfileIds: isConnected
          ? prev.connectedProfileIds.filter((id) => id !== profileId)
          : [...prev.connectedProfileIds, profileId],
        publicProfiles: prev.publicProfiles.map((p) =>
          p.id === profileId
            ? {
                ...p,
                connectionsCount: Math.max(
                  0,
                  p.connectionsCount + (isConnected ? -1 : 1)
                ),
              }
            : p
        ),
      };
    });
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        updateOrganization,
        populateSampleDataForOrg,
        addDepartment,
        deleteDepartment,
        addWorkforceMember,
        updateWorkforceMember,
        removeWorkforceMember,
        addProject,
        updateProjectStatus,
        addTask,
        updateTaskStatus,
        submitWorkReport,
        reviewWorkReport,
        submitWorkRequest,
        reviewWorkRequest,
        addJobPosting,
        toggleJobStatus,
        deleteJobPosting,
        upsertCandidateProfile,
        submitJobApplication,
        updateApplicationStatus,
        scheduleInterview,
        updateInterviewStatus,
        sendMessage,
        hireApplicantAsEmployee,
        markNotificationRead,
        markAllNotificationsRead,
        toggleConnectProfile,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}
