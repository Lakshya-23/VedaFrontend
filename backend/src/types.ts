export interface IQuestionType {
  type: string;
  count: number;
  marksEach: number;
}

export interface IQuestion {
  number: number;
  text: string;
  difficulty: "Easy" | "Moderate" | "Challenging";
  marks: number;
}

export interface ISection {
  title: string;
  heading: string;
  instruction: string;
  questions: IQuestion[];
}

export interface IAnswerKeyItem {
  number: number;
  answer: string;
}

export interface IGeneratedPaper {
  aiSummary: string;
  title: string;
  subject: string;
  className: string;
  timeAllowed: string;
  sections: ISection[];
  answerKey: IAnswerKeyItem[];
}
