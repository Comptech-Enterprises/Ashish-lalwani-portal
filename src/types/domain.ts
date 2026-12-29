export interface User {
  userId: string;
  name: string;
  email: string;
  /** Plain text in the seed data, for the demo only. */
  passwordHash: string;
  employeeId: string;
  department: string;
  designation: string;
  status: 'ACTIVE' | 'INACTIVE';
}

/** A user as it leaves the service layer: never includes the password. */
export type PublicUser = Omit<User, 'passwordHash'>;

export interface Instructor {
  userId: string;
  name: string;
  title: string;
  avgRating: number;
  studentsCount: number;
  courseCount: number;
}

export interface Lesson {
  lessonId: string;
  sectionId: string;
  title: string;
  type: 'VIDEO';
  durationSec: number;
  videoAssetId: string;
  position: number;
}

export interface Section {
  sectionId: string;
  courseId: string;
  title: string;
  position: number;
  lessons: Lesson[];
}

export interface Course {
  courseId: string;
  ownerInstructorId: string;
  title: string;
  subtitle: string;
  description: string;
  whatYouWillLearn: string[];
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  thumbnailUrl: string;
  status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED';
  sections: Section[];
}

export interface CourseStats {
  courseId: string;
  avgRating: number;
  ratingCount: number;
}

/** What `GET /courses/{courseId}` returns. */
export interface CourseDetail extends Course {
  instructor: Instructor;
  stats: CourseStats;
}

/** An enrollment. */
export interface Access {
  accessId: string;
  userId: string;
  courseId: string;
  scopeType: 'ASSIGNED';
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  assignedAt: string;
}

export interface Entitlement {
  courseId: string;
  hasAccess: boolean;
}

export interface Progress {
  userId: string;
  courseId: string;
  lessonId: string;
  durationSec: number;
  maxPositionSec: number;
  lastPositionSec: number;
  completed: boolean;
  updatedAt: string;
}

/** Progress for one course, keyed by lessonId. */
export type ProgressMap = Record<string, Progress>;

export interface ProgressEvent {
  courseId: string;
  lessonId: string;
  positionSec: number;
  durationSec: number;
}

export interface Review {
  reviewId: string;
  courseId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Certificate {
  certificateId: string;
  userId: string;
  courseId: string;
  credentialCode: string;
  issuedAt: string;
}

export interface Playback {
  url: string;
  posterUrl: string | null;
}
