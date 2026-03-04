export type QuestionType =
  | "text"
  | "textarea"
  | "yesno"
  | "radio"
  | "select"
  | "file"
  | "number"
  | "custom";

export interface QuestionOption {
  label: string;
  value: string;
}

export interface QuestionConfig {
  id: string;
  question: string;
  type: QuestionType;
  required?: boolean;
  options?: QuestionOption[];
  placeholder?: string;
  allowCustom?: boolean;
}

export interface AnswerPayload {
  question: string;
  answer: string;
}

export interface SubmissionPayload {
  name: string;
  email: string;
  role: string;
  answers: AnswerPayload[];
  /** file names only, binary is sent in multipart body */
  files: string[];
}

